import { z } from "zod";
import { requiredString } from "@infinidream/shared/schemas/form-fields";
import { emailSchema } from "./email.schema";

export type SignupRequestValues = {
  email: string;
  firstname: string;
  lastname: string;
  // password: string;
  code?: string;
};

const getCharacterValidationError = (str: string) => {
  return `Your password must have at least 1 ${str} character`;
};

const passwordRules = (requiredMessage: string, minLengthMessage: string) =>
  z
    .string(requiredMessage)
    .min(10, minLengthMessage)
    .regex(/[0-9]/, getCharacterValidationError("number"))
    .regex(/[a-z]/, getCharacterValidationError("lowercase"))
    .regex(/[A-Z]/, getCharacterValidationError("uppercase"));

/**
 * Match password rules with workos
 */
export const passwordSchemaProperty = passwordRules(
  "password is a required field",
  "Password must be at least 10 characters.",
);

export const confirmPasswordSchemaProperty = passwordRules(
  "confirmPassword is a required field",
  "Confirm password must be at least 10 characters.",
);

export const SignupSchema = z.object({
  email: emailSchema,
  firstName: requiredString("First name is required.").max(
    50,
    "firstName must be at most 50 characters",
  ),
  lastName: requiredString("Last name is required.").max(
    50,
    "lastName must be at most 50 characters",
  ),
  // password: passwordSchemaProperty,
  // confirmPassword: confirmPasswordSchemaProperty,
  code: z.string().optional(),
  terms: z
    .boolean("You must agree to the Terms of Service.")
    .refine((accepted) => accepted, "You must agree to the Terms of Service."),
});

export type SignupFormValues = z.infer<typeof SignupSchema>;

export default SignupSchema;
