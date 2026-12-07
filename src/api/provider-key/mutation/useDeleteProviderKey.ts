import { useMutation } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import queryClient from "@infinidream/shared/api/query-client";
import { providerKeyKeys } from "@infinidream/shared/api/provider-key/provider-key.keys";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { ProviderName } from "@infinidream/shared/types/provider-key.types";

const deleteProviderKey = async (provider: ProviderName) => {
  const { data } = await axiosClient.delete<ApiResponse<undefined>>(
    `/v1/provider-keys/${provider}`,
    {
      headers: JSON_HEADERS,
    },
  );
  return data;
};

export const useDeleteProviderKey = () => {
  return useMutation<ApiResponse<undefined>, Error, ProviderName>({
    mutationFn: deleteProviderKey,
    mutationKey: ["deleteProviderKey"],
    onSuccess: (_data, provider) => {
      void queryClient.invalidateQueries({
        queryKey: providerKeyKeys.detail(provider),
      });
    },
  });
};
