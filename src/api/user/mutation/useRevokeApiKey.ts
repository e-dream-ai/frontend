import { useMutation } from "@tanstack/react-query";
import {
  ContentType,
  getRequestHeaders,
} from "@infinidream/shared/constants/auth.constants";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { ApiKey } from "@infinidream/shared/types/auth.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";

export const REVOKE_APIKEY_MUTATION_KEY = "revokeApiKey";

const revokeApiKey = ({ uuid }: { uuid?: string }) => {
  return async () => {
    return axiosClient
      .delete(`/v1/user/${uuid}/apikey`, {
        headers: getRequestHeaders({
          contentType: ContentType.none,
        }),
      })
      .then((res) => {
        return res.data;
      });
  };
};

type HookProps = {
  uuid?: string;
};

export const useRevokeApiKey = ({ uuid }: HookProps) => {
  return useMutation<ApiResponse<{ apikey: ApiKey }>, Error>({
    mutationFn: revokeApiKey({ uuid }),
    mutationKey: [REVOKE_APIKEY_MUTATION_KEY],
  });
};
