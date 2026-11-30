import { z } from "zod";

export const ProviderKeySchema = z.object({
  key: z
    .string("components.provider_key_card.key_required")
    .trim()
    .regex(/^[\x21-\x7e]+$/, "components.provider_key_card.invalid_format"),
});

export type ProviderKeyFormRequest = z.infer<typeof ProviderKeySchema>;
