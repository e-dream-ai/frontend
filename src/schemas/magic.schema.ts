import { z } from "zod";
import { emailSchema } from "./email.schema";

export const MagicSchema = z.object({
  email: emailSchema,
  code: z
    .string("Code is required.")
    .length(6, "code must be exactly 6 characters"),
});

export type MagicFormValues = z.infer<typeof MagicSchema>;

export default MagicSchema;
