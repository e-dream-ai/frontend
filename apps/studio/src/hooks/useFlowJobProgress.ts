import { useMemo } from "react";
import { useFlowStore } from "@/stores/flow.store";
import type { JobUpdate } from "@infinidream/shared/hooks/useJobTracking";
import { useJobTracking } from "@infinidream/shared/hooks/useJobTracking";
import { isPendingStatus } from "@infinidream/shared/utils/job-progress.util";
import { findTransitionIndexByDream } from "../utils/flow-progress.util";

// Safety net only. Joining a dream room replays the dream's real status, so a
// pending edge recovers on join/reconnect without polling; this covers an event
// dropped mid-session, which is rare enough not to warrant a tight loop.
const RECONCILE = { intervalMs: 30_000 };

const getTransitionStatus = (uuid: string) => {
  const { transitions } = useFlowStore.getState();
  return transitions[findTransitionIndexByDream(transitions, uuid)]?.status;
};

const applyTransitionUpdate = (
  uuid: string,
  { status, previousStatus, progress }: JobUpdate,
) => {
  const nextStatus =
    status ?? (isPendingStatus(previousStatus) ? previousStatus : undefined);
  if (!nextStatus) return;

  const { transitions, updateTransitionStatus } = useFlowStore.getState();
  updateTransitionStatus(
    findTransitionIndexByDream(transitions, uuid),
    nextStatus,
    progress,
  );
};

export function useFlowJobProgress() {
  const transitions = useFlowStore((s) => s.transitions);

  const pendingUuids = useMemo(
    () =>
      transitions.flatMap((transition) =>
        transition.dreamUuid && isPendingStatus(transition.status)
          ? [transition.dreamUuid]
          : [],
      ),
    [transitions],
  );

  useJobTracking({
    pendingUuids,
    getStatus: getTransitionStatus,
    onUpdate: applyTransitionUpdate,
    reconcile: RECONCILE,
    toastFailures: true,
  });
}
