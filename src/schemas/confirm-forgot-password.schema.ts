import { z } from "zod";
import { requiredString } from "@infinidream/shared/schemas/form-fields";
import {
  confirmPasswordSchemaProperty,
  passwordSchemaProperty,
} from "./signup.schema";

export type ConfirmForgotPasswordRequestValues = {
  username: string;
  code: string;
  password: string;
};

export const ConfirmForgotPasswordSchema = z
  .object({
    code: requiredString("code is a required field"),
    password: passwordSchemaProperty,
    confirmPassword: confirmPasswordSchemaProperty,
  })
  .refine(
    ({ password, confirmPassword }) =>
      confirmPassword === "" || confirmPassword === password,
    { path: ["confirmPassword"], error: "Passwords must match" },
  );

export type ConfirmForgotPasswordFormValues = z.infer<
  typeof ConfirmForgotPasswordSchema
>;

export default ConfirmForgotPasswordSchema;
