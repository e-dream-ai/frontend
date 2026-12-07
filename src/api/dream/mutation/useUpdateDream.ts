import { useMutation } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import type { UpdateDreamRequestValues } from "@/schemas/update-dream.schema";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { Dream } from "@infinidream/shared/types/dream.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";

type MutateFunctionParams = {
  uuid?: string;
};

export const UPDATE_DREAM_MUTATION_KEY = "updateDream";

const updateDream = ({ uuid }: MutateFunctionParams) => {
  return async (values: UpdateDreamRequestValues) => {
    return axiosClient
      .put(`/v1/dream/${uuid ?? ""}`, values, {
        headers: JSON_HEADERS,
      })
      .then((res) => {
        return res.data;
      });
  };
};

export const useUpdateDream = (uuid?: string) => {
  return useMutation<
    ApiResponse<{ dream: Dream }>,
    Error,
    UpdateDreamRequestValues
  >({
    mutationFn: updateDream({ uuid }),
    mutationKey: [UPDATE_DREAM_MUTATION_KEY],
  });
};
