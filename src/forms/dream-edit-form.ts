import { zodResolver } from "@hookform/resolvers/zod";
import type { TFunction } from "i18next";
import moment from "moment";
import { z } from "zod";
import { FORMAT } from "@infinidream/shared/constants/moment.constants";
import {
  descriptionField,
  featureRankField,
  nameField,
  numericInput,
  selectOption,
  unvalidated,
} from "@infinidream/shared/schemas/form-fields";
import type { Dream } from "@infinidream/shared/types/dream.types";
import {
  formatEta,
  framesToSeconds,
  secondsToTimeFormat,
} from "@infinidream/shared/utils/video.utils";
import { CCA_LICENSE } from "@/constants/select.constants";
import type { UpdateDreamRequestValues } from "@/schemas/update-dream.schema";
import { parsePromptObject, serializeDreamPrompt } from "@/utils/dream.util";
import { formatFileSize } from "@/utils/file.util";
import { toFixedNumber } from "@/utils/number.util";
import { filterCcaLicenceOption } from "@/utils/select.util";
import { isHttpUrl, isUuid } from "@/utils/string.util";
import { getUserName } from "@/utils/user.util";
import {
  ownershipFields,
  toOwnershipRequest,
  toOwnershipValues,
} from "./entity-ownership";

const ACTIVITY_LEVEL_DECIMALS = 4;

const keyframeOption = (name: string) =>
  selectOption(z.uuid(`${name}.value must be a valid UUID`));

const displayOnlyFields = {
  processedVideoSize: z.string().optional(),
  processedVideoFrames: z.string().optional(),
  processedVideoFPS: unvalidated<string>(),
  processedMediaResolution: unvalidated<string>(),
  render_duration: z.string().optional(),
  user: z.string().optional(),
  upvotes: unvalidated<number>(),
  downvotes: unvalidated<number>(),
  created_at: z.string().optional(),
  processed_at: unvalidated<string>(),
};

const UpdateDreamSchema = z.object({
  name: nameField,
  description: descriptionField,
  prompt: unvalidated<Record<string, unknown> | null>(),
  sourceUrl: z
    .string()
    .refine(
      (value) => !value || isHttpUrl(value) || isUuid(value),
      "Source must be a valid http(s) URL or a dream UUID.",
    )
    .optional(),
  activityLevel: numericInput(
    z.number("Activity level must be a number"),
  ).optional(),
  featureRank: featureRankField,
  ccbyLicense: selectOption(z.string()),
  startKeyframe: keyframeOption("startKeyframe"),
  endKeyframe: keyframeOption("endKeyframe"),
  ...ownershipFields,
  ...displayOnlyFields,
});

export type UpdateDreamFormValues = z.input<typeof UpdateDreamSchema>;
export type UpdateDreamFormOutput = z.output<typeof UpdateDreamSchema>;

const toDisplayOnlyValues = (dream?: Dream) => ({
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
  upvotes: dream?.upvotes,
  downvotes: dream?.downvotes,
  created_at: moment(dream?.created_at).format(FORMAT),
  processed_at: dream?.processed_at
    ? moment(dream?.processed_at).format(FORMAT)
    : "-",
});

export const dreamEditForm = {
  resolver: zodResolver(UpdateDreamSchema),

  toValues: ({
    dream,
    isAdmin,
    t,
  }: {
    dream?: Dream;
    isAdmin: boolean;
    t: TFunction;
  }) => ({
    name: dream?.name ?? "",
    description: dream?.description ?? "",
    prompt: parsePromptObject(dream?.prompt),
    sourceUrl: dream?.sourceUrl ?? "",
    activityLevel: dream
      ? toFixedNumber(dream.activityLevel, ACTIVITY_LEVEL_DECIMALS)
      : undefined,
    featureRank: dream?.featureRank,
    ccbyLicense: filterCcaLicenceOption(dream?.ccbyLicense, t),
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
    ...toOwnershipValues(dream, isAdmin, t),
    ...toDisplayOnlyValues(dream),
  }),

  toRequest: (
    data: UpdateDreamFormOutput,
    isAdmin: boolean,
  ): UpdateDreamRequestValues => ({
    name: data.name,
    description: data.description,
    prompt: serializeDreamPrompt(data.prompt),
    sourceUrl: data.sourceUrl,
    activityLevel: data.activityLevel,
    featureRank: data.featureRank,
    ccbyLicense: data.ccbyLicense?.value === CCA_LICENSE.TRUE,
    startKeyframe: data.startKeyframe?.value ?? null,
    endKeyframe: data.endKeyframe?.value ?? null,
    ...toOwnershipRequest(data, isAdmin),
  }),
};
