import { useDreamRooms } from "@infinidream/shared/hooks/useDreamRooms";
import { useEffect, useCallback, useMemo, useRef } from "react";
import { toast } from "react-toastify";
import queryClient from "@infinidream/shared/api/query-client";
import { useFlowStore } from "@/stores/flow.store";
import { useSocket } from "@infinidream/shared/hooks/useSocket";
import { fetchDream } from "@infinidream/shared/api/dream/query/useDream";
import { JOB_PROGRESS_EVENT } from "@infinidream/shared/constants/remote-control.constants";
import {
  mapSocketStatus,
  shouldApplyStatus,
  isPendingStatus,
} from "./mapSocketStatus";
import { findTransitionIndexByDream } from "../utils/flow-progress.util";
import { userKeys } from "@infinidream/shared/api/user/user.keys";
import { useDreamReconcile } from "./useDreamReconcile";

// Safety net only. Joining a dream room replays the dream's real status, so a
// pending edge recovers on join/reconnect without polling; this covers an event
// dropped mid-session, which is rare enough not to warrant a tight loop.
const RECONCILE_POLL_MS = 30_000;

export function useFlowJobProgress() {
  const { socket } = useSocket();

  const transitions = useFlowStore((s) => s.transitions);

  const toastedFailuresRef = useRef<Set<string>>(new Set());
  const toastFailure = useCallback((uuid: string, error?: string | null) => {
    if (!error || toastedFailuresRef.current.has(uuid)) return;
    toastedFailuresRef.current.add(uuid);
    toast.error(error);
  }, []);

  const pendingUuids = useMemo(
    () =>
      transitions.flatMap((transition) =>
        transition.dreamUuid && isPendingStatus(transition.status)
          ? [transition.dreamUuid]
          : [],
      ),
    [transitions],
  );

  const applyStatus = useCallback(
    (uuid: string, rawStatus?: string, progress?: number, stage?: string) => {
      const { transitions: current } = useFlowStore.getState();
      const idx = findTransitionIndexByDream(current, uuid);
      if (idx === -1) return;

      const currentStatus = current[idx].status;
      const mappedStatus = mapSocketStatus(rawStatus, stage);

      const currentTracked =
        currentStatus === "queue" || currentStatus === "processing"
          ? currentStatus
          : undefined;
      const nextStatus = shouldApplyStatus(currentStatus, mappedStatus)
        ? mappedStatus
        : currentTracked;
      if (!nextStatus) return;

      useFlowStore.getState().updateTransitionStatus(idx, nextStatus, progress);
      if (nextStatus === "failed" || nextStatus === "processed") {
        void queryClient.invalidateQueries({ queryKey: userKeys.all() });
      }
      return nextStatus;
    },
    [],
  );

  const handleProgress = useCallback(
    (data: {
      dreamUuid?: string;
      dream_uuid?: string;
      status?: string;
      stage?: string;
      progress?: number | null;
    }) => {
      const uuid = data.dreamUuid || data.dream_uuid;
      if (!uuid) return;

      const nextStatus = applyStatus(
        uuid,
        data.status,
        data.progress ?? undefined,
        data.stage,
      );

      if (nextStatus === "failed") {
        fetchDream(uuid)
          .then((dream) => toastFailure(uuid, dream?.error))
          .catch(() => {});
      }
    },
    [applyStatus, toastFailure],
  );

  useEffect(() => {
    if (!socket) return;
    socket.on(JOB_PROGRESS_EVENT, handleProgress);
    return () => {
      socket.off(JOB_PROGRESS_EVENT, handleProgress);
    };
  }, [socket, handleProgress]);

  useDreamRooms(pendingUuids);

  useDreamReconcile(
    pendingUuids,
    { refetchInterval: RECONCILE_POLL_MS, refetchIntervalInBackground: false },
    (uuid, dream) => {
      // A processed dream is done whatever its last progress snapshot said.
      const done = dream.status === "processed";
      const status = done
        ? dream.status
        : dream.jobProgress?.status ?? dream.status;
      const stage = done ? undefined : dream.jobProgress?.stage;
      if (mapSocketStatus(status, stage) === "failed") {
        toastFailure(uuid, dream.error);
      }
      applyStatus(
        uuid,
        status,
        dream.jobProgress?.progress ?? undefined,
        stage,
      );
    },
  );
}
