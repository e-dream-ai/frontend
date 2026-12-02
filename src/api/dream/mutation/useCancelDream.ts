import { useMutation } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import type { Dream } from "@infinidream/shared/types/dream.types";

type MutateFunctionParams = {
  uuid?: string;
};

export type CancelDreamResponse = ApiResponse<{
  message: string;
  jobFound: boolean;
  runpodCancelled: boolean;
  statusRestored: boolean;
  dream: Dream;
}>;

export const CANCEL_DREAM_MUTATION_KEY = "cancelDream";

const cancelDream = ({ uuid }: MutateFunctionParams) => {
  return async () => {
    return axiosClient
      .post<CancelDreamResponse>(
        `/v1/dream/${uuid ?? ""}/cancel-job`,
        {},
        {
          headers: JSON_HEADERS,
        },
      )
      .then((res) => {
        return res.data;
      });
  };
};

export const useCancelDream = (uuid?: string) => {
  return useMutation<CancelDreamResponse, Error>({
    mutationFn: cancelDream({ uuid }),
    mutationKey: [CANCEL_DREAM_MUTATION_KEY],
  });
};
