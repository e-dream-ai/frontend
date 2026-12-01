import { z } from "zod";
import {
  numericInput,
  requiredSelectOption,
  requiredString,
} from "@infinidream/shared/schemas/form-fields";
import { emailSchema } from "./email.schema";

const roleField = requiredSelectOption(z.number(), "Role is required.");

export const InviteByEmailSchema = z.object({
  email: emailSchema,
  role: roleField,
});

export type InviteByEmailFormValues = z.infer<typeof InviteByEmailSchema>;

export const InviteCustomCodeSchema = z.object({
  code: requiredString("Code is required.").regex(
    /^[ABCDEFGHJKLMNPQRSTUVWXYZ0123456789]*$/,
    "Code should contain A-Z and 0-9 (excluding I and O)",
  ),
  size: numericInput(
    z
      .number({
        error: ({ input }) =>
          input === undefined
            ? "Redeem size is required."
            : "Redeem size must be a number.",
      })
      .int("Redeem size must be an integer.")
      .min(1, "Redeem size must be 1 at least."),
  ),
  role: roleField,
});

export type InviteCustomCodeFormOutput = z.output<
  typeof InviteCustomCodeSchema
>;

export type InviteRequestValues = {
  email?: string;
  code?: string;
  size?: number;
  codeLength?: number;
  roleId?: number;
};
