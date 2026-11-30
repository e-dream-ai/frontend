import { z } from "zod";
import { requiredString } from "@infinidream/shared/schemas/form-fields";
import { emailSchema } from "./email.schema";

export const MagicLoginSchema = z.object({
  email: emailSchema,
});

export type MagicLoginFormValues = z.infer<typeof MagicLoginSchema>;

export const LoginSchema = MagicLoginSchema.extend({
  password: requiredString("Password is required."),
});

export type LoginFormValues = z.infer<typeof LoginSchema>;

export default LoginSchema;
