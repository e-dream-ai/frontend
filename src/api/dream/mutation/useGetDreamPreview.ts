import { useMutation } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";

type MutateFunctionParams = {
  uuid?: string;
};

export const GET_DREAM_PREVIEW_MUTATION_KEY = "getDreamPreview";

const getDreamPreview = ({ uuid }: MutateFunctionParams) => {
  return async () => {
    return axiosClient
      .get(`/v1/dream/${uuid ?? ""}/preview`, {
        headers: JSON_HEADERS,
      })
      .then((res) => {
        return res.data;
      });
  };
};

export const useGetDreamPreview = (uuid?: string) => {
  return useMutation<
    ApiResponse<{
      preview_frame: string | null;
    }>,
    Error
  >({
    mutationFn: getDreamPreview({ uuid }),
    mutationKey: [GET_DREAM_PREVIEW_MUTATION_KEY],
  });
};
