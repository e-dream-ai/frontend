import { z } from "zod";
import { emailSchema } from "./email.schema";

export const CreatePasswordResetSchema = z.object({
  email: emailSchema,
});

export type CreatePasswordResetFormValues = z.infer<
  typeof CreatePasswordResetSchema
>;
