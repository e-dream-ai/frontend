import { useMemo } from "react";
import { useDeforumStore } from "@/stores/deforum.store";
import type { JobUpdate } from "@infinidream/shared/hooks/useJobTracking";
import { useJobTracking } from "@infinidream/shared/hooks/useJobTracking";
import { isPendingStatus } from "@infinidream/shared/utils/job-progress.util";

// Safety net only, as in the flow: joining a dream room replays its status.
const RECONCILE = { intervalMs: 30_000 };

const getRenderStatus = (dreamUuid: string) => {
  const { clips, removedClips } = useDeforumStore.getState();
  for (const clip of [...clips, ...removedClips.map((r) => r.clip)]) {
    for (const render of [clip.test, clip.final]) {
      if (render?.dreamUuid === dreamUuid) return render.status;
    }
  }
};

const applyRenderUpdate = (uuid: string, { status, progress }: JobUpdate) => {
  if (status) {
    useDeforumStore.getState().updateRenderStatus(uuid, status, progress);
  }
};

/**
 * Follows every in-flight deforum render — test and final — to completion,
 * including those of clips removed to History while they rendered.
 */
export function useDeforumJobProgress() {
  const clips = useDeforumStore((s) => s.clips);
  const removedClips = useDeforumStore((s) => s.removedClips);

  const pendingUuids = useMemo(
    () =>
      [...clips, ...removedClips.map((r) => r.clip)].flatMap((clip) =>
        [clip.test, clip.final].flatMap((r) =>
          r && isPendingStatus(r.status) ? [r.dreamUuid] : [],
        ),
      ),
    [clips, removedClips],
  );

  useJobTracking({
    pendingUuids,
    getStatus: getRenderStatus,
    onUpdate: applyRenderUpdate,
    reconcile: RECONCILE,
    toastFailures: true,
  });
}
