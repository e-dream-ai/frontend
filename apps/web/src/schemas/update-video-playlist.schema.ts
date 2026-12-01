import { z } from "zod";
import {
  playlistOptionField,
  videoUploadFields,
} from "@infinidream/shared/schemas/form-fields";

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
