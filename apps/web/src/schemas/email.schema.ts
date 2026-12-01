import isEmail from "validator/lib/isEmail";
import { requiredString } from "@infinidream/shared/schemas/form-fields";

export const emailSchema = requiredString("Email is required.").refine(
  (value) => !value || isEmail(value),
  "Please enter a valid email address.",
);
