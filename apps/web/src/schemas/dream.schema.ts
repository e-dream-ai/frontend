import { z } from "zod";
import { videoUploadFields } from "@infinidream/shared/schemas/form-fields";

export type DreamRequestValues = {
  uuid: string;
};

export const CreateDreamSchema = z.object(videoUploadFields);

export type CreateDreamFormOutput = z.output<typeof CreateDreamSchema>;
