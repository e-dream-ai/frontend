import { useCallback, useRef, useState } from "react";
import Bugsnag from "@bugsnag/js";
import { toast } from "react-toastify";
import { useFlowStore } from "@/stores/flow.store";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import { buildVideoAlgoParams } from "@/components/pages/studio/utils/build-video-algo-params";
import { settingsToAction } from "@/components/pages/studio/utils/resolve-flow-settings";
import type { FlowTransition } from "@infinidream/shared/types/flow.types";
import queryClient from "@infinidream/shared/api/query-client";
import { ensureFlowKeyframe } from "@/components/pages/studio/utils/flow-keyframes";
import {
  resolveGenerationTargets,
  resolveSelectedTargets,
} from "@/components/pages/studio/utils/flow-generation-targets";
import { userKeys } from "@infinidream/shared/api/user/user.keys";

// Cap concurrent dream creations so "Generate All" doesn't fan out 50+ requests at once.
const GENERATE_CONCURRENCY = 4;

/** Worker-pool style concurrency cap over a list of transition targets. */
async function runWithConcurrency(
  targets: ReadonlyArray<{ index: number; transition: FlowTransition }>,
  run: (index: number, transition: FlowTransition) => Promise<void>,
): Promise<void> {
  let cursor = 0;
  const worker = async () => {
    while (cursor < targets.length) {
      const next = targets[cursor++];
      await run(next.index, next.transition);
    }
  };
  await Promise.all(
    Array.from(
      { length: Math.min(GENERATE_CONCURRENCY, targets.length) },
      worker,
    ),
  );
}

export function useFlowGeneration() {
  const [isGenerating, setIsGenerating] = useState(false);
  const generatingCount = useRef(0);

  // Actions are stable refs — subscribe individually, not via useShallow.
  const recordTransitionRun = useFlowStore((s) => s.recordTransitionRun);
  const updateTransitionStatus = useFlowStore((s) => s.updateTransitionStatus);
  const deselectTransitions = useFlowStore((s) => s.deselectTransitions);

  const generateTransition = useCallback(
    async (index: number, transition: FlowTransition) => {
      // Read latest store state directly — keeps the callback identity stable
      // and avoids re-creating it on every settings keystroke.
      const store = useFlowStore.getState();
      const settings = transition.settings;

      const fromKf = store.referenceFrames.find(
        (frame) => frame.id === transition.fromFrameId,
      );
      if (!fromKf) {
        Bugsnag.notify(
          new Error(`Reference frame not found: ${transition.fromFrameId}`),
        );
        updateTransitionStatus(index, "failed");
        return;
      }

      const imageRef = fromKf.dreamUuid || fromKf.imageUrl;

      const toKf = store.referenceFrames.find(
        (frame) => frame.id === transition.toFrameId,
      );
      if (!toKf) {
        Bugsnag.notify(
          new Error(`Reference frame not found: ${transition.toFrameId}`),
        );
        updateTransitionStatus(index, "failed");
        return;
      }
      const endImageRef = toKf.dreamUuid || toKf.imageUrl;

      const algoParams = buildVideoAlgoParams({
        model: settings.model,
        action: settingsToAction(settings),
        imageUuid: imageRef,
        endImageUuid: endImageRef,
        imageSize: undefined,
        duration: settings.duration,
        numInferenceSteps: settings.steps,
        guidance: settings.guidance,
        seed: settings.seed,
        negativePrompt: settings.negativePrompt,
      });
      const name = `${fromKf.name || "frame"} → ${toKf.name || "frame"}`;

      try {
        const headers = JSON_HEADERS;
        const [startKeyframe, endKeyframe] = await Promise.all([
          ensureFlowKeyframe(fromKf),
          ensureFlowKeyframe(toKf),
        ]);
        const { data: createData } = await axiosClient.post(
          "/v1/dream",
          { name, prompt: JSON.stringify(algoParams) },
          { headers },
        );
        const dreamUuid = createData?.data?.dream?.uuid;
        if (!dreamUuid) {
          throw new Error("No dream UUID returned from API");
        }

        await axiosClient.put(
          `/v1/dream/${dreamUuid}`,
          { startKeyframe, endKeyframe },
          { headers },
        );

        // The snapshot is a copy of the settings themselves — they are already
        // complete, so there is nothing to resolve and nothing that can drift
        // out from under a recorded take.
        recordTransitionRun(index, dreamUuid, { ...settings }, Date.now());
        updateTransitionStatus(index, "queue");
      } catch (error) {
        Bugsnag.notify(error as Error);
        updateTransitionStatus(index, "failed");
      }
    },
    [recordTransitionRun, updateTransitionStatus],
  );

  const startGenerating = useCallback(() => {
    generatingCount.current += 1;
    setIsGenerating(true);
  }, []);

  const stopGenerating = useCallback(() => {
    generatingCount.current -= 1;
    if (generatingCount.current <= 0) {
      generatingCount.current = 0;
      setIsGenerating(false);
    }
  }, []);

  const generateAll = useCallback(async () => {
    startGenerating();
    try {
      const store = useFlowStore.getState();
      const { targets, skippedForMismatch } = resolveGenerationTargets(
        store.transitions,
        store.referenceFrames,
      );

      if (skippedForMismatch > 0) {
        toast.info(
          `Skipped ${skippedForMismatch} transition${
            skippedForMismatch === 1 ? "" : "s"
          } with mismatched aspect ratios. Open one to generate it anyway.`,
        );
      }

      await runWithConcurrency(targets, generateTransition);
      if (targets.length > 0) {
        await queryClient.invalidateQueries({ queryKey: userKeys.all() });
      }
    } finally {
      stopGenerating();
    }
  }, [generateTransition, startGenerating, stopGenerating]);

  /**
   * Regenerate an explicit selection. Unlike Generate All this does not skip
   * already-processed transitions — asking for a rerun of the ones you picked
   * is the whole point — but it still refuses aspect-ratio mismatches, which
   * would only fail the same way they did before.
   */
  const generateMany = useCallback(
    async (indices: readonly number[]) => {
      startGenerating();
      try {
        const { transitions, referenceFrames } = useFlowStore.getState();
        const { targets, skippedForMismatch } = resolveSelectedTargets(
          indices,
          transitions,
          referenceFrames,
        );
        // What is queued — by this click or already in flight — is done being
        // set up, so it leaves the selection now, before the requests go out.
        // Only a mismatch stays selected: it still wants attention. With the
        // selection empty, Generate goes back to covering just the
        // transitions whose video is behind their settings.
        deselectTransitions([
          ...targets.map((t) => t.index),
          ...indices.filter((i) => {
            const status = transitions[i]?.status;
            return status === "queue" || status === "processing";
          }),
        ]);

        if (skippedForMismatch > 0) {
          toast.info(
            `Skipped ${skippedForMismatch} transition${
              skippedForMismatch === 1 ? "" : "s"
            } with mismatched aspect ratios.`,
          );
        }

        await runWithConcurrency(targets, generateTransition);
        if (targets.length > 0) {
          await queryClient.invalidateQueries({ queryKey: userKeys.all() });
        }
      } finally {
        stopGenerating();
      }
    },
    [deselectTransitions, generateTransition, startGenerating, stopGenerating],
  );

  return { generateAll, generateMany, isGenerating };
}
