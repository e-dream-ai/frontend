import { useCallback, useEffect, useMemo, useRef } from "react";
import { useQueries, type QueryFunctionContext } from "@tanstack/react-query";
import { toast } from "react-toastify";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { Dream } from "@infinidream/shared/types/dream.types";
import queryClient from "@infinidream/shared/api/query-client";
import { USER_QUERY_KEY } from "@infinidream/shared/api/user/query/useUser";
import {
  DREAM_QUERY_KEY,
  fetchDream,
  getDreamResponse,
} from "@infinidream/shared/api/dream/query/useDream";
import { useDeforumStore } from "@/stores/deforum.store";
import { useSocket } from "@infinidream/shared/hooks/useSocket";
import { useDreamRooms } from "@infinidream/shared/hooks/useDreamRooms";
import { JOB_PROGRESS_EVENT } from "@infinidream/shared/constants/remote-control.constants";
import {
  isPendingStatus,
  mapSocketStatus,
  shouldApplyStatus,
} from "./mapSocketStatus";

// Safety net only, as in the flow: joining a dream room replays its status.
const RECONCILE_POLL_MS = 30_000;

const findRenderStatus = (dreamUuid: string) => {
  const { clips, removedClips } = useDeforumStore.getState();
  for (const clip of [...clips, ...removedClips.map((r) => r.clip)]) {
    for (const render of [clip.test, clip.final]) {
      if (render?.dreamUuid === dreamUuid) return render.status;
    }
  }
  return null;
};

/**
 * Follows every in-flight deforum render — test and final — to completion,
 * including those of clips removed to History while they rendered.
 */
export function useDeforumJobProgress() {
  const { socket } = useSocket();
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

  const toasted = useRef(new Set<string>());
  const toastFailure = useCallback((uuid: string, error?: string | null) => {
    if (!error || toasted.current.has(uuid)) return;
    toasted.current.add(uuid);
    toast.error(error);
  }, []);

  const applyStatus = useCallback(
    (uuid: string, raw?: string, progress?: number, stage?: string) => {
      const current = findRenderStatus(uuid);
      if (current === null) return;
      const next = mapSocketStatus(raw, stage);
      if (!next || !shouldApplyStatus(current, next)) return;
      useDeforumStore.getState().updateRenderStatus(uuid, next, progress);
      if (next === "failed" || next === "processed") {
        void queryClient.invalidateQueries([USER_QUERY_KEY]);
      }
      return next;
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
      const next = applyStatus(
        uuid,
        data.status,
        data.progress ?? undefined,
        data.stage,
      );
      if (next === "failed") {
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

  useQueries({
    queries: pendingUuids.map((uuid) => ({
      queryKey: [DREAM_QUERY_KEY, uuid],
      queryFn: ({ signal }: QueryFunctionContext) =>
        getDreamResponse(uuid, signal),
      select: (response: ApiResponse<{ dream: Dream }>) => response.data?.dream,
      refetchInterval: RECONCILE_POLL_MS,
      refetchIntervalInBackground: false,
      onSuccess: (dream: Dream | undefined) => {
        if (!dream) return;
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
    })),
  });
}
