import type { Dream } from "../types/dream.types";
import type {
  DreamJobProgress,
  JobStage,
  JobStatus,
} from "../types/job-progress.types";
import type { StudioImage } from "../types/studio.types";

export interface DreamProgressSource {
  uuid: string;
  status: string;
  jobProgress?: DreamJobProgress;
  updated_at?: string;
}

const DREAM_STATES: Record<string, [JobStatus, JobStage]> = {
  queue: ["IN_QUEUE", "queued"],
  processing: ["IN_PROGRESS", "ingesting"],
  processed: ["COMPLETED", "completed"],
  failed: ["FAILED", "failed"],
  none: ["CANCELLED", "idle"],
};

export const isActiveProgress = (progress?: DreamJobProgress) =>
  progress?.stage === "queued" ||
  progress?.stage === "rendering" ||
  progress?.stage === "ingesting";

export function progressFromDream(
  dream: DreamProgressSource,
): DreamJobProgress {
  if (dream.jobProgress) return dream.jobProgress;

  const [status, stage] = DREAM_STATES[dream.status] ?? ["CANCELLED", "idle"];
  return {
    dream_uuid: dream.uuid,
    status,
    stage,
    progress: stage === "completed" ? 100 : null,
    countdown_ms: null,
    updated_at: dream.updated_at ? Date.parse(dream.updated_at) : 0,
  };
}

export function latestProgress(
  current: DreamJobProgress | undefined,
  next: DreamJobProgress,
): DreamJobProgress {
  if (!current) return next;

  if (current.seq !== undefined && next.seq !== undefined) {
    return next.seq >= current.seq ? next : current;
  }

  if (current.seq !== undefined || next.seq !== undefined) {
    const [observed, fallback] =
      next.seq !== undefined ? [next, current] : [current, next];
    return isActiveProgress(fallback) ? observed : fallback;
  }

  return next.updated_at >= current.updated_at ? next : current;
}

export type DreamJobStatus = StudioImage["status"];

const SOCKET_TO_STATUS: Record<string, DreamJobStatus> = {
  COMPLETED: "processed",
  PROCESSED: "processed",
  IN_PROGRESS: "processing",
  PROCESSING: "processing",
  IN_QUEUE: "queue",
  QUEUE: "queue",
  FAILED: "failed",
  TIMED_OUT: "failed",
  CANCELLED: "failed",
};

/**
 * The backend's `stage` outranks the raw status. When the GPU finishes, the
 * status reads COMPLETED while the stage is still "ingesting": the video
 * service has yet to transcode it, so there is nothing to play. Treating that
 * as done turned cells gold before their clip existed.
 */
export const mapSocketStatus = (
  raw?: string,
  stage?: string,
): DreamJobStatus | undefined => {
  if (stage === "ingesting") return "processing";
  return raw ? SOCKET_TO_STATUS[raw.toUpperCase()] : undefined;
};

const STATUS_RANK: Record<string, number> = {
  queue: 0,
  processing: 1,
  processed: 2,
  failed: 2,
};

export const isPendingStatus = (
  status: string | null | undefined,
): status is "queue" | "processing" =>
  status === "queue" || status === "processing";

export const isSettledStatus = (
  status: string | null | undefined,
): status is "processed" | "failed" =>
  status === "processed" || status === "failed";

export const shouldApplyStatus = (
  current: string | null | undefined,
  next: string | null | undefined,
): boolean => {
  if (!next) return false;
  if (!current) return true;
  return (STATUS_RANK[next] ?? 0) >= (STATUS_RANK[current] ?? 0);
};

export const jobSnapshotFromDream = (dream: Dream) => {
  // A processed dream is done whatever its last progress snapshot said.
  const done = dream.status === "processed";
  return {
    status: done ? dream.status : dream.jobProgress?.status ?? dream.status,
    stage: done ? undefined : dream.jobProgress?.stage,
    progress: dream.jobProgress?.progress,
  };
};
