import { useEffect, useRef } from "react";
import { useQueries, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { dreamKeys } from "../api/dream/dream.keys";
import {
  dreamQuery,
  getDreamResponse,
  selectDream,
} from "../api/dream/query/useDream";
import { userKeys } from "../api/user/user.keys";
import { JOB_PROGRESS_EVENT } from "../constants/remote-control.constants";
import type { Dream } from "../types/dream.types";
import type { DreamJobStatus } from "../utils/job-progress.util";
import {
  isSettledStatus,
  jobSnapshotFromDream,
  mapSocketStatus,
  shouldApplyStatus,
} from "../utils/job-progress.util";
import { useDreamRooms } from "./useDreamRooms";
import useSocket from "./useSocket";

export type JobUpdate = {
  status?: DreamJobStatus;
  previousStatus: string;
  progress?: number;
  stage?: string;
  previewFrame?: string;
};

export type JobReconcileOptions = {
  intervalMs: number;
  disconnectedIntervalMs?: number;
  staleTime?: number;
  refetchOnWindowFocus?: boolean;
};

type JobTrackingOptions = {
  pendingUuids: readonly string[];
  getStatus: (uuid: string) => string | undefined;
  onUpdate: (uuid: string, update: JobUpdate) => void;
  reconcile: JobReconcileOptions;
  toastFailures?: boolean;
};

type JobProgressEvent = {
  dreamUuid?: string;
  dream_uuid?: string;
  status?: string;
  stage?: string;
  progress?: number | null;
  preview_frame?: string;
};

type JobSnapshot = {
  status?: string;
  stage?: string;
  progress?: number | null;
  previewFrame?: string;
};

export const useJobTracking = ({
  pendingUuids,
  getStatus,
  onUpdate,
  reconcile,
  toastFailures = false,
}: JobTrackingOptions) => {
  const queryClient = useQueryClient();
  const { socket, isConnected } = useSocket();
  const {
    intervalMs,
    disconnectedIntervalMs = intervalMs,
    ...queryOptions
  } = reconcile;

  const toastFailure = async (uuid: string, dream?: Dream) => {
    const failedDream =
      dream ??
      (await getDreamResponse(uuid).then(selectDream, () => undefined));
    if (failedDream?.error) toast.error(failedDream.error);
  };

  const observe = (uuid: string, snapshot: JobSnapshot, dream?: Dream) => {
    const previousStatus = getStatus(uuid);
    if (previousStatus === undefined) return;

    const mappedStatus = mapSocketStatus(snapshot.status, snapshot.stage);
    const status = shouldApplyStatus(previousStatus, mappedStatus)
      ? mappedStatus
      : undefined;
    const hasSettled =
      isSettledStatus(status) && !isSettledStatus(previousStatus);

    if (hasSettled) {
      if (!dream) {
        void queryClient.invalidateQueries({
          queryKey: dreamKeys.detail(uuid),
        });
      }
      void queryClient.invalidateQueries({ queryKey: userKeys.all() });
    }

    onUpdate(uuid, {
      status,
      previousStatus,
      progress: snapshot.progress ?? undefined,
      stage: snapshot.stage,
      previewFrame: snapshot.previewFrame,
    });

    if (hasSettled && status === "failed" && toastFailures) {
      void toastFailure(uuid, dream);
    }
  };

  const observeRef = useRef(observe);
  useEffect(() => {
    observeRef.current = observe;
  });

  useEffect(() => {
    if (!socket) return;

    const onProgress = (event: JobProgressEvent) => {
      const uuid = event.dreamUuid || event.dream_uuid;
      if (!uuid) return;
      observeRef.current(uuid, {
        status: event.status,
        stage: event.stage,
        progress: event.progress,
        previewFrame: event.preview_frame,
      });
    };

    socket.on(JOB_PROGRESS_EVENT, onProgress);
    return () => {
      socket.off(JOB_PROGRESS_EVENT, onProgress);
    };
  }, [socket]);

  useDreamRooms(pendingUuids);

  const polledDreams = useQueries({
    queries: pendingUuids.map((uuid) => ({
      ...dreamQuery(uuid),
      select: selectDream,
      refetchInterval: isConnected ? intervalMs : disconnectedIntervalMs,
      ...queryOptions,
    })),
  });
  const reconciledAt = useRef(new Map<string, number>());

  useEffect(() => {
    polledDreams.forEach(({ data: dream, dataUpdatedAt }, index) => {
      const uuid = pendingUuids[index];
      if (!dream || reconciledAt.current.get(uuid) === dataUpdatedAt) return;
      reconciledAt.current.set(uuid, dataUpdatedAt);
      observe(uuid, jobSnapshotFromDream(dream), dream);
    });
  });
};
