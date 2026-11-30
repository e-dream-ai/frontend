import { z } from "zod";
import { isHttpUrl, isUuid } from "@/utils/string.util";
import {
  descriptionField,
  featureRankField,
  nameField,
  numericInput,
  selectOption,
  unvalidated,
} from "@infinidream/shared/schemas/form-fields";

export type UpdateDreamRequestValues = {
  name: string;
  description?: string;
  prompt?: string;
  sourceUrl?: string;
  activityLevel?: number;
  featureRank?: number;
  displayedOwner?: number;
  startKeyframe?: string | null;
  endKeyframe?: string | null;
  nsfw?: boolean;
  hidden?: boolean;
  ccbyLicense?: boolean;
};

const keyframeOption = (name: string) =>
  selectOption(z.uuid(`${name}.value must be a valid UUID`));

export const UpdateDreamSchema = z.object({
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
  processedVideoSize: z.string().optional(),
  processedVideoFrames: z.string().optional(),
  processedVideoFPS: unvalidated<string>(),
  processedMediaResolution: unvalidated<string>(),
  render_duration: z.string().optional(),
  user: z.string().optional(),
  displayedOwner: selectOption(z.number()),
  nsfw: selectOption(z.string()),
  hidden: selectOption(z.string()),
  ccbyLicense: selectOption(z.string()),
  startKeyframe: keyframeOption("startKeyframe"),
  endKeyframe: keyframeOption("endKeyframe"),
  upvotes: unvalidated<number>(),
  downvotes: unvalidated<number>(),
  created_at: z.string().optional(),
  processed_at: unvalidated<string>(),
});

export type UpdateDreamFormValues = z.input<typeof UpdateDreamSchema>;
export type UpdateDreamFormOutput = z.output<typeof UpdateDreamSchema>;

export default UpdateDreamSchema;
