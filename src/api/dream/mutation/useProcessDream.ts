import { useMutation } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { Dream } from "@infinidream/shared/types/dream.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";

type MutateFunctionParams = {
  uuid?: string;
};

export const PROCESS_DREAM_MUTATION_KEY = "processDream";

const processDream = ({ uuid }: MutateFunctionParams) => {
  return async () => {
    return axiosClient
      .post(
        `/v1/dream/${uuid ?? ""}/process-dream`,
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

export const useProcessDream = (uuid?: string) => {
  return useMutation<ApiResponse<{ dream: Dream }>, Error>({
    mutationFn: processDream({ uuid }),
    mutationKey: [PROCESS_DREAM_MUTATION_KEY],
  });
};
