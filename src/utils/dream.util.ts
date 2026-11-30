import type { JobStage } from "@infinidream/shared/types/job-progress.types";
import { ApiResponse } from "@infinidream/shared/types/api.types";
import {
  Dream,
  DreamMediaType,
  DreamProcessingPhase,
  DreamStatusType,
} from "@infinidream/shared/types/dream.types";
import { formatFileSize } from "./file.util";
import {
  formatEta,
  framesToSeconds,
  secondsToTimeFormat,
} from "@infinidream/shared/utils/video.utils";
import { getUserName } from "./user.util";
import { FORMAT } from "@infinidream/shared/constants/moment.constants";
import moment from "moment";
import { TFunction } from "i18next";
import { CCA_LICENSE, HIDDEN, NSFW } from "@/constants/select.constants";
import {
  UpdateDreamFormOutput,
  UpdateDreamRequestValues,
} from "@/schemas/update-dream.schema";
import {
  filterCcaLicenceOption,
  filterHiddenOption,
  filterNsfwOption,
} from "./select.util";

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

// format dream obj to fill form
export const formatDreamForm = ({
  dream,
  isAdmin,
  t,
}: {
  dream?: Dream;
  isAdmin: boolean;
  t: TFunction;
}) => {
  return {
    name: dream?.name ?? "",
    description: dream?.description ?? "",
    prompt: parsePromptObject(dream?.prompt),
    sourceUrl: dream?.sourceUrl ?? "",
    activityLevel: dream?.activityLevel,
    featureRank: dream?.featureRank,
    processedVideoSize: dream?.processedVideoSize
      ? formatFileSize(dream?.processedVideoSize)
      : "-",
    processedVideoFrames: dream?.processedVideoFrames
      ? secondsToTimeFormat(
          framesToSeconds(dream?.processedVideoFrames, dream?.activityLevel),
        )
      : "-",
    render_duration: dream?.render_duration
      ? formatEta(Math.floor(dream.render_duration / 1000))
      : "-",
    processedVideoFPS: dream?.processedVideoFPS
      ? `${dream?.processedVideoFPS} Original FPS`
      : "-",
    processedMediaResolution:
      dream?.processedMediaWidth && dream?.processedMediaHeight
        ? `${dream.processedMediaWidth}x${dream.processedMediaHeight}`
        : "-",
    user: getUserName(dream?.user),
    /**
     * set displayedOwner
     * for admins always show displayedOwner
     * for normal users show displayedOwner, if doesn't exists, show user
     */
    displayedOwner: isAdmin
      ? {
          value: dream?.displayedOwner?.id,
          label: getUserName(dream?.displayedOwner),
        }
      : {
          value: dream?.displayedOwner?.id ?? dream?.user?.id,
          label: getUserName(dream?.displayedOwner ?? dream?.user),
        },
    nsfw: filterNsfwOption(dream?.nsfw, t),
    hidden: filterHiddenOption(dream?.hidden, t),
    ccbyLicense: filterCcaLicenceOption(dream?.ccbyLicense, t),
    upvotes: dream?.upvotes,
    downvotes: dream?.downvotes,
    /**
     * keyframes
     */
    startKeyframe: {
      label: dream?.startKeyframe?.name ?? "-",
      value: dream?.startKeyframe?.uuid,
    },
    endKeyframe: {
      label: dream?.endKeyframe?.name ?? "-",
      value: dream?.endKeyframe?.uuid,
    },
    created_at: moment(dream?.created_at).format(FORMAT),
    processed_at: dream?.processed_at
      ? moment(dream?.processed_at).format(FORMAT)
      : "-",
  };
};

export const formatDreamRequest = (
  data: UpdateDreamFormOutput,
  isAdmin: boolean = false,
): UpdateDreamRequestValues => {
  return {
    name: data.name,
    description: data.description,
    prompt: serializeDreamPrompt(data.prompt),
    sourceUrl: data.sourceUrl,
    activityLevel: data.activityLevel,
    featureRank: data.featureRank,
    displayedOwner: data?.displayedOwner?.value,
    nsfw: data.nsfw?.value === NSFW.TRUE,
    ccbyLicense: data.ccbyLicense?.value === CCA_LICENSE.TRUE,
    startKeyframe: data?.startKeyframe?.value ?? null,
    endKeyframe: data?.endKeyframe?.value ?? null,

    // If user is admin, add allowed extra fields
    ...(isAdmin
      ? {
          hidden: data.hidden?.value === HIDDEN.TRUE,
        }
      : {}),
  };
};
