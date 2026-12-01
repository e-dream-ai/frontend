import useApiQuery from "../../shared/useApiQuery";
import { providerKeyKeys } from "../provider-key.keys";
import type {
  ProviderKeyStatus,
  ProviderName,
} from "../../../types/provider-key.types";

type ProviderKeyResponse = { providerKey: ProviderKeyStatus | null };

const FIVE_MINUTES = 5 * 60 * 1000;

export const useProviderKey = (provider: ProviderName, enabled = true) => {
  return useApiQuery<ProviderKeyResponse>(
    providerKeyKeys.detail(provider),
    `/v1/provider-keys?provider=${provider}`,
    { staleTime: FIVE_MINUTES, enabled },
  );
};
