import { useMutation } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import { ApiResponse } from "@infinidream/shared/types/api.types";
import { Dream } from "@infinidream/shared/types/dream.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";

type MutateFunctionParams = {
  uuid?: string;
};

export const DOWNVOTE_DREAM_MUTATION_KEY = "downvoteDream";

const downvoteDream = ({ uuid }: MutateFunctionParams) => {
  return async () => {
    return axiosClient
      .put(
        `/v1/dream/${uuid ?? ""}/downvote`,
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

export const useDownvoteDream = (uuid?: string) => {
  return useMutation<ApiResponse<{ dream: Dream }>, Error>(
    downvoteDream({ uuid }),
    {
      mutationKey: [DOWNVOTE_DREAM_MUTATION_KEY],
    },
  );
};
