import { useEffect } from "react";
import { useShallow } from "zustand/react/shallow";
import { useStudioStore } from "@/stores/studio.store";
import queryClient from "@infinidream/shared/api/query-client";
import { fetchDream } from "@infinidream/shared/api/dream/query/useDream";
import type { JobUpdate } from "@infinidream/shared/hooks/useJobTracking";
import { useJobTracking } from "@infinidream/shared/hooks/useJobTracking";
import {
  isPendingStatus,
  isSettledStatus,
} from "@infinidream/shared/utils/job-progress.util";
import { userKeys } from "@infinidream/shared/api/user/user.keys";
import { dreamMediaUrl } from "../utils/resolve-dream-media";
import { useDreamMediaResolver } from "./useDreamMediaResolver";

const RECONCILE = {
  intervalMs: 30_000,
  disconnectedIntervalMs: 5000,
  staleTime: 1000,
  refetchOnWindowFocus: true,
};

const getImageStatus = (uuid: string) =>
  useStudioStore.getState().images.find((img) => img.uuid === uuid)?.status;

const getJobStatus = (uuid: string) =>
  useStudioStore.getState().jobs.find((j) => j.dreamUuid === uuid)?.status;

const applyJobUpdate = (
  uuid: string,
  { status, previousStatus, progress, stage, previewFrame }: JobUpdate,
) => {
  const state = useStudioStore.getState();

  state.updateJob(uuid, {
    progress,
    ingesting: stage === "ingesting",
    previewFrame,
    ...(status ? { status } : {}),
  });

  if (status !== "processed" || isSettledStatus(previousStatus)) return;

  fetchDream(uuid)
    .then((dream) => {
      if (dream?.thumbnail) {
        useStudioStore
          .getState()
          .updateJob(uuid, { thumbnailUrl: dream.thumbnail });
      }
    })
    .catch(() => {});

  if (state.activeTab !== "generate") {
    state.incrementNewCompleted();
  }
};

export const useStudioJobProgress = () => {
  const resolveMedia = useDreamMediaResolver();

  const pendingImageUuids = useStudioStore(
    useShallow((s) =>
      s.images.filter((img) => isPendingStatus(img.status)).map((i) => i.uuid),
    ),
  );
  const pendingJobUuids = useStudioStore(
    useShallow((s) =>
      s.jobs.filter((j) => isPendingStatus(j.status)).map((j) => j.dreamUuid),
    ),
  );

  const applyImageUpdate = (
    uuid: string,
    { status, previousStatus, progress, previewFrame }: JobUpdate,
  ) => {
    const state = useStudioStore.getState();
    const image = state.images.find((img) => img.uuid === uuid);

    state.updateImage(uuid, {
      progress,
      previewFrame,
      ...(status ? { status } : {}),
    });

    if (
      status !== "processed" ||
      !isPendingStatus(previousStatus) ||
      image?.url?.startsWith("http")
    ) {
      return;
    }

    resolveMedia(uuid)
      .then((dream) => {
        const url = dreamMediaUrl(dream);
        if (url) {
          useStudioStore.getState().updateImage(uuid, { url });
        }
      })
      .catch(() => {});
  };

  useJobTracking({
    pendingUuids: pendingImageUuids,
    getStatus: getImageStatus,
    onUpdate: applyImageUpdate,
    reconcile: RECONCILE,
  });
  useJobTracking({
    pendingUuids: pendingJobUuids,
    getStatus: getJobStatus,
    onUpdate: applyJobUpdate,
    reconcile: RECONCILE,
    toastFailures: true,
  });

  const hasPending = pendingImageUuids.length > 0 || pendingJobUuids.length > 0;
  useEffect(() => {
    if (hasPending)
      void queryClient.invalidateQueries({ queryKey: userKeys.all() });
  }, [hasPending]);
};
