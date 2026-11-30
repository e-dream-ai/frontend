import { z } from "zod";
import { descriptionField, nameField } from "./form-fields";

export const CreatePlaylistSchema = z.object({
  name: nameField,
  nsfw: z.boolean().optional(),
  hidden: z.boolean().optional(),
  ccbyLicense: z.boolean().optional(),
  description: descriptionField,
  sourceUrl: z.string().optional(),
});

export type CreatePlaylistFormValues = z.infer<typeof CreatePlaylistSchema>;

export type CreatePlaylistRequestValues = CreatePlaylistFormValues & {
  prompt?: Record<string, unknown> | string;
};

export default CreatePlaylistSchema;
