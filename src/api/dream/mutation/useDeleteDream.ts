import { useMutation } from "@tanstack/react-query";
import {
  ContentType,
  getRequestHeaders,
} from "@infinidream/shared/constants/auth.constants";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { Dream } from "@infinidream/shared/types/dream.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";

export const DELETE_DREAM_MUTATION_KEY = "deleteDream";

type MutateFunctionParams = {
  uuid?: string;
};

const deleteDream = ({ uuid }: MutateFunctionParams) => {
  return async () => {
    return axiosClient
      .delete(`/v1/dream/${uuid}`, {
        headers: getRequestHeaders({
          contentType: ContentType.none,
        }),
      })
      .then((res) => {
        return res.data;
      });
  };
};

export const useDeleteDream = (uuid?: string) => {
  return useMutation<ApiResponse<{ dream: Dream }>, Error, unknown>({
    mutationFn: deleteDream({ uuid }),
    mutationKey: [DELETE_DREAM_MUTATION_KEY],
  });
};
