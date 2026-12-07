import type { JobStage } from "@infinidream/shared/types/job-progress.types";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type {
  Dream,
  DreamProcessingPhase,
} from "@infinidream/shared/types/dream.types";
import {
  DreamMediaType,
  DreamStatusType,
} from "@infinidream/shared/types/dream.types";

export const getDreamNameOrUUID = (dream?: Dream) => dream?.name || dream?.uuid;

const FINISHED_JOB_STATUSES = new Set(["CANCELLED", "FAILED"]);

export const getDreamProcessingPhase = (
  isProcessing: boolean,
  jobStatus?: string,
  stage?: JobStage,
): DreamProcessingPhase | undefined => {
  if (!isProcessing) return undefined;
  if (stage === "ingesting") return "INGESTING";
  if (stage === "rendering") return "RENDERING";
  if (stage === "queued") return "QUEUED";

  const status = (jobStatus ?? "").toUpperCase();
  if (FINISHED_JOB_STATUSES.has(status)) return undefined;
  if (status === "IN_PROGRESS") return "RENDERING";
  if (status === "IN_QUEUE") return "QUEUED";
  return "INGESTING";
};

export type DreamStatusBadgeTone =
  | "draft"
  | "uploading"
  | "processing"
  | "failed";

export type DreamStatusBadge = {
  tone: DreamStatusBadgeTone;
  labelKey: string;
};

export const getDreamStatusBadge = (dream?: Dream): DreamStatusBadge | null => {
  if (!dream) return null;
  switch (dream.status) {
    case DreamStatusType.FAILED:
      return { tone: "failed", labelKey: "components.item_card.status.failed" };
    case DreamStatusType.QUEUE:
    case DreamStatusType.PROCESSING:
      return {
        tone: "processing",
        labelKey: "components.item_card.status.processing",
      };
    case DreamStatusType.NONE:
      return dream.prompt
        ? { tone: "draft", labelKey: "components.item_card.status.draft" }
        : {
            tone: "uploading",
            labelKey: "components.item_card.status.uploading",
          };
    case DreamStatusType.PROCESSED:
    default:
      return null;
  }
};

/**
 * Whether a dream card should offer a play button. Dreams still rendering
 * have nothing to play yet, and a still image has nothing to play at all
 * (frontend#624).
 */
export const isDreamPlayable = (dream?: Dream): boolean =>
  !!dream &&
  dream.status !== DreamStatusType.QUEUE &&
  dream.status !== DreamStatusType.PROCESSING &&
  dream.mediaType !== DreamMediaType.IMAGE;

export const serializeDreamPrompt = (
  prompt?: string | Record<string, unknown> | null,
): string | undefined => {
  if (prompt === null || prompt === undefined) return undefined;
  if (typeof prompt === "string") return prompt;
  try {
    return JSON.stringify(prompt);
  } catch {
    return undefined;
  }
};

export const parsePromptObject = (
  prompt?: string | Record<string, unknown> | null,
): Record<string, unknown> | null => {
  if (prompt === null || prompt === undefined) return null;
  try {
    if (typeof prompt === "string") {
      const parsed = JSON.parse(prompt);
      return typeof parsed === "object" && parsed !== null ? parsed : null;
    }
    if (typeof prompt === "object") {
      return prompt as Record<string, unknown>;
    }
  } catch {
    return null;
  }
  return null;
};

export const generateDreamOptimisticApiResponse = ({
  dream,
}: {
  dream?: Dream;
}): ApiResponse<{ dream?: Dream }> => {
  return { success: true, data: { dream } };
};

export const removePlaylistItemFromDream = ({
  dream,
  playlistItemId,
}: {
  dream?: Dream;
  playlistItemId?: number;
}): Dream | undefined => {
  if (dream?.playlistItems) {
    dream.playlistItems = dream.playlistItems.filter(
      (pi) => pi.id !== playlistItemId,
    );
  }
  return dream;
};

/**
 * Calculates the time in HH:MM:SS format based on the provided video frames, fps, and frame number.
 *
 * @param {number} videoFrames - The total number of frames in the video.
 * @param {number} FPS - The frames per second of the video.
 * @param {number} frameNumber - The current frame number.
 * @returns {string} - Time in HH:MM:SS format.
 */
export const calculateTimeFromFrames = ({
  frameNumber,
  videoFrames,
  fps,
}: {
  frameNumber?: number;
  videoFrames?: number;
  fps?: number;
}) => {
  if (!frameNumber || !videoFrames || !fps) {
    return "00:00:00";
  }

  // Adjust the frame number by adding 1 to account for zero-based indexing
  const adjustedFrameNumber = frameNumber + 1;

  // Calculate the current time in seconds
  const currentTimeSeconds = adjustedFrameNumber / fps;

  // Convert the current time in seconds to hours, minutes, and seconds
  const hours = Math.floor(currentTimeSeconds / 3600);
  const minutes = Math.floor((currentTimeSeconds % 3600) / 60);
  const seconds = Math.floor(currentTimeSeconds % 60);

  // Format the time as HH:MM:SS
  return `${hours.toString().padStart(2, "0")}:${minutes
    .toString()
    .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
};
