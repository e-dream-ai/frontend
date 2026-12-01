import { z } from "zod";
import {
  descriptionField,
  nameField,
  numericInput,
  parseNumericInput,
  selectOption,
} from "@infinidream/shared/schemas/form-fields";

export type ProfileFormRequest = {
  name: string;
  description?: string;
  role?: number;
  nsfw?: boolean;
  enableMarketingEmails?: boolean;
  enableCreatingProprietaryDreams?: boolean;
  quota?: number;
  providerCreditsUsd?: number;
  dailyQuotaUsd?: number | null;
};

const MAX_USD_AMOUNT = 999999.9999;

const parseUsdAmount = (value: number | string | null | undefined) =>
  value === "" || value == null ? undefined : parseNumericInput(value);

const usdAmountField = (name: string, label: string) =>
  z.preprocess(
    parseUsdAmount,
    z
      .number(`${label} must be a number.`)
      .min(0, `${name} must be greater than or equal to 0`)
      .max(
        MAX_USD_AMOUNT,
        `${name} must be less than or equal to ${MAX_USD_AMOUNT}`,
      )
      .optional(),
  );

export const ProfileSchema = z.object({
  name: nameField,
  description: descriptionField,
  role: selectOption(z.number()),
  nsfw: selectOption(z.string()),
  enableMarketingEmails: selectOption(z.string()),
  enableCreatingProprietaryDreams: selectOption(z.string()),
  quota: numericInput(
    z
      .number("quota must be a number.")
      .min(0, "quota must be greater than or equal to 0"),
  ),
  providerCreditsUsd: usdAmountField("providerCreditsUsd", "current credits"),
  dailyQuotaUsd: usdAmountField("dailyQuotaUsd", "daily credit limit"),
  dailyQuotaUnlimited: selectOption(z.string()),
});

export type ProfileFormOutput = z.output<typeof ProfileSchema>;

export default ProfileSchema;
