import { useMutation } from "@tanstack/react-query";
import {
  ContentType,
  getRequestHeaders,
} from "@infinidream/shared/constants/auth.constants";
import type { CreateKeyframeFormRequest } from "@/schemas/create-keyframe.schema";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { Keyframe } from "@infinidream/shared/types/keyframe.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";

export const CREATE_KEYFRAME_MUTATION_KEY = "createKeyframe";

const createKeyframe = () => {
  return async (params: CreateKeyframeFormRequest) => {
    return axiosClient
      .post(`/v1/keyframe`, params, {
        headers: getRequestHeaders({
          contentType: ContentType.none,
        }),
      })
      .then((res) => {
        return res.data;
      });
  };
};

export const useCreateKeyframe = () => {
  return useMutation<
    ApiResponse<{ keyframe: Keyframe }>,
    Error,
    CreateKeyframeFormRequest
  >({
    mutationFn: createKeyframe(),
    mutationKey: [CREATE_KEYFRAME_MUTATION_KEY],
  });
};
