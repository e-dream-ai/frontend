import { useCallback, useState } from "react";
import Bugsnag from "@bugsnag/js";
import { toast } from "react-toastify";
import { useDeforumStore } from "@/stores/deforum.store";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import queryClient from "@infinidream/shared/api/query-client";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { Dream } from "@infinidream/shared/types/dream.types";
import type {
  DeforumClip,
  DeforumRenderKind,
} from "@infinidream/shared/types/deforum.types";
import { buildDeforumAlgoParams } from "../utils/deforum-params";
import { resolveDeforumTargets } from "../utils/deforum-targets";
import { userKeys } from "@infinidream/shared/api/user/user.keys";

// Same cap as the flow: a big playlist shouldn't fire every request at once.
const GENERATE_CONCURRENCY = 4;

export function useDeforumGeneration() {
  const [busy, setBusy] = useState(0);
  const recordRender = useDeforumStore((s) => s.recordRender);

  const renderClip = useCallback(
    async (clip: DeforumClip, kind: DeforumRenderKind) => {
      const settings = clip.settings;
      const name = kind === "test" ? `${clip.name} (test)` : clip.name;
      try {
        const { data } = await axiosClient.post<ApiResponse<{ dream: Dream }>>(
          "/v1/dream",
          {
            name,
            prompt: JSON.stringify(buildDeforumAlgoParams(settings, kind)),
          },
          { headers: JSON_HEADERS },
        );
        const dreamUuid = data.data?.dream?.uuid;
        if (!dreamUuid) throw new Error("No dream UUID returned from API");
        recordRender(clip.id, kind, {
          dreamUuid,
          createdAt: Date.now(),
          settings,
        });
      } catch (error) {
        Bugsnag.notify(error as Error);
        toast.error(`Could not start ${name}.`);
      }
    },
    [recordRender],
  );

  const generate = useCallback(
    async (kind: DeforumRenderKind) => {
      const { clips, selectedIds } = useDeforumStore.getState();
      const targets = resolveDeforumTargets(clips, selectedIds, kind);
      if (targets.length === 0) return;

      setBusy((n) => n + 1);
      try {
        let cursor = 0;
        const worker = async () => {
          while (cursor < targets.length) {
            await renderClip(targets[cursor++], kind);
          }
        };
        await Promise.all(
          Array.from(
            { length: Math.min(GENERATE_CONCURRENCY, targets.length) },
            worker,
          ),
        );
        await queryClient.invalidateQueries({ queryKey: userKeys.all() });
      } finally {
        setBusy((n) => n - 1);
      }
    },
    [renderClip],
  );

  return { generate, isGenerating: busy > 0 };
}
