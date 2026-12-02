import { z } from "zod";
import type { CompletedPart } from "@infinidream/shared/schemas/multipart-upload";
import {
  nameField,
  selectOption,
} from "@infinidream/shared/schemas/form-fields";

export type UpdateKeyframeRequestValues = {
  uuid: string;
  values: {
    name: string;
    displayedOwner?: number;
  };
};

export const UpdateKeyframeSchema = z.object({
  name: nameField,
  user: z.string().optional(),
  displayedOwner: selectOption(z.number()),
  created_at: z.string().optional(),
});

export type UpdateKeyframeFormValues = z.infer<typeof UpdateKeyframeSchema>;

export type InitKeyframeImageMultipartUploadFormValues = {
  uuid?: string;
  values: {
    extension: string;
  };
};

export type InitKeyframeImageMultipartUploadResponse = {
  keyframe?: Keyframe;
  uploadId?: string;
  urls?: Array<string>;
};

export type CompleteKeyframeImageMultipartUploadFormValues = {
  uuid?: string;
  values: {
    extension?: string;
    parts?: Array<CompletedPart>;
    uploadId?: string;
  };
};

export default UpdateKeyframeSchema;
