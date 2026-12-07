import { useMutation } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import queryClient from "@infinidream/shared/api/query-client";
import { providerKeyKeys } from "@infinidream/shared/api/provider-key/provider-key.keys";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type {
  ProviderKeyStatus,
  ProviderName,
} from "@infinidream/shared/types/provider-key.types";

type UpsertProviderKeyParams = { provider: ProviderName; key: string };

const upsertProviderKey = async (params: UpsertProviderKeyParams) => {
  const { data } = await axiosClient.post<
    ApiResponse<{ providerKey: ProviderKeyStatus }>
  >("/v1/provider-keys", params, {
    headers: JSON_HEADERS,
  });
  return data;
};

export const useUpsertProviderKey = () => {
  return useMutation<
    ApiResponse<{ providerKey: ProviderKeyStatus }>,
    Error,
    UpsertProviderKeyParams
  >({
    mutationFn: upsertProviderKey,
    mutationKey: ["upsertProviderKey"],
    onSuccess: (_data, { provider }) => {
      void queryClient.invalidateQueries({
        queryKey: providerKeyKeys.detail(provider),
      });
    },
  });
};
