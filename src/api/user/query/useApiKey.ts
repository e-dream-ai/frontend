import { useQuery } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { ApiKey } from "@infinidream/shared/types/auth.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";

export const APIKEY_QUERY_KEY = "getApiKey";

type QueryFunctionParams = {
  uuid?: string;
};

const getApiKey = ({ uuid }: QueryFunctionParams) => {
  return async () =>
    axiosClient
      .get(`/v1/user/${uuid}/apikey`, {
        headers: JSON_HEADERS,
      })
      .then((res) => res.data);
};

type HookParams = {
  uuid?: string;
};

export const useApiKey = ({ uuid }: HookParams) => {
  return useQuery<ApiResponse<{ apikey: ApiKey }>, Error>({
    queryKey: [APIKEY_QUERY_KEY],
    queryFn: getApiKey({ uuid }),
    enabled: Boolean(uuid),
  });
};
