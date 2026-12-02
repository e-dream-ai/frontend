import { useMutation } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { Dream } from "@infinidream/shared/types/dream.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";

type MutateFunctionParams = {
  uuid?: string;
};

export const UPVOTE_DREAM_MUTATION_KEY = "upvoteDream";

const upvoteDream = ({ uuid }: MutateFunctionParams) => {
  return async () => {
    return axiosClient
      .put(
        `/v1/dream/${uuid ?? ""}/upvote`,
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

export const useUpvoteDream = (uuid?: string) => {
  return useMutation<ApiResponse<{ dream: Dream }>, Error>({
    mutationFn: upvoteDream({ uuid }),
    mutationKey: [UPVOTE_DREAM_MUTATION_KEY],
  });
};
