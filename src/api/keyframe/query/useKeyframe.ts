import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import type { Keyframe } from "@infinidream/shared/types/keyframe.types";
import useApiQuery from "@infinidream/shared/api/shared/useApiQuery";
import queryClient from "@infinidream/shared/api/query-client";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import type { ApiResponse } from "@infinidream/shared/types/api.types";

export const KEYFRAME_QUERY_KEY = "getKeyframe";

type KeyframeResponse = {
  keyframe?: Keyframe;
};

export const fetchKeyframe = async (uuid?: string) => {
  const data = await queryClient.fetchQuery<
    ApiResponse<{ keyframe: Keyframe }>
  >({
    queryKey: [KEYFRAME_QUERY_KEY, uuid],
    queryFn: () =>
      axiosClient
        .get(`/v1/keyframe/${uuid ?? ""}`, {
          headers: JSON_HEADERS,
        })
        .then((res) => {
          return res.data;
        }),
  });

  return data?.data?.keyframe;
};

export const useKeyframe = (uuid?: string) =>
  useApiQuery<KeyframeResponse>(
    [KEYFRAME_QUERY_KEY, uuid],
    `/v1/keyframe/${uuid ?? ""}`,
  );
