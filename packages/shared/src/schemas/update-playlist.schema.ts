import { z } from "zod";
import {
  descriptionField,
  featureRankField,
  nameField,
  numericInput,
  playlistOptionField,
  selectOption,
  unvalidated,
  videoUploadFields,
} from "./form-fields";

const parseFadeSeconds = (value: number | string | null | undefined) => {
  if (typeof value !== "string") return value;
  return value.trim() === "" ? null : Number(value.replace(",", "."));
};

export const UpdatePlaylistSchema = z.object({
  name: nameField,
  description: descriptionField,
  prompt: unvalidated<Record<string, unknown> | null>(),
  featureRank: featureRankField,
  loops: numericInput(
    z
      .number("Loops must be an integer")
      .int("loops must be an integer")
      .min(0, "loops must be greater than or equal to 0"),
  ).optional(),
  // Empty input means "auto": null, and the client picks the fade.
  // Accept "2,5" too: decimal keyboards in some locales only offer a comma.
  transitionTime: z.preprocess(
    parseFadeSeconds,
    z
      .number("Fade must be a number of seconds")
      .min(0, "transitionTime must be greater than or equal to 0")
      .max(60, "transitionTime must be less than or equal to 60")
      .nullish(),
  ),
  user: z.string().optional(),
  displayedOwner: selectOption(z.number()),
  nsfw: selectOption(z.string()),
  hidden: selectOption(z.string()),
  created_at: z.string().optional(),
});

export type UpdatePlaylistFormValues = z.input<typeof UpdatePlaylistSchema>;
export type UpdatePlaylistFormOutput = z.output<typeof UpdatePlaylistSchema>;

export const UpdateVideoPlaylistSchema = z.object({
  playlist: playlistOptionField,
  ...videoUploadFields,
});

export type UpdateVideoPlaylistFormValues = z.input<
  typeof UpdateVideoPlaylistSchema
>;
export type UpdateVideoPlaylistFormOutput = z.output<
  typeof UpdateVideoPlaylistSchema
>;

export type UpdatePlaylistRequestValues = {
  uuid: string;
  values: {
    name: string;
    description?: string;
    prompt?: Record<string, unknown> | string;
    featureRank?: number;
    loops?: number;
    transitionTime?: number | null;
    displayedOwner?: number;
    nsfw?: boolean;
    hidden?: boolean;
  };
};

export default UpdatePlaylistSchema;
