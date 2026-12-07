import { z } from "zod";
import {
  nameField,
  playlistOptionField,
} from "@infinidream/shared/schemas/form-fields";

export type CreateKeyframeFormRequest = {
  name: string;
};

export const CreateKeyframeSchema = z.object({
  name: nameField,
  playlist: playlistOptionField,
});

export type CreateKeyframeFormValues = z.infer<typeof CreateKeyframeSchema>;

export default CreateKeyframeSchema;
