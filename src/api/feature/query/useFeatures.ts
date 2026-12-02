import { useQuery } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import type { Feature } from "@/types/feature.types";

export const FEATURES_QUERY_KEY = "getFeatures";

const getFeatures = () => {
  return async () =>
    axiosClient
      .get(`/v1/feature`, {
        headers: JSON_HEADERS,
      })
      .then((res) => res.data);
};

export const useFeatures = () => {
  return useQuery<ApiResponse<{ features: Feature[] }>, Error>({
    queryKey: [FEATURES_QUERY_KEY],
    queryFn: getFeatures(),
  });
};
