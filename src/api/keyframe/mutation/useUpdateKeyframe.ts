import { useMutation } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import type { UpdateKeyframeRequestValues } from "@/schemas/update-keyframe.schema";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { Keyframe } from "@infinidream/shared/types/keyframe.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";

export const UPDATE_KEYFRAME_MUTATION_KEY = "updateKeyframe";

const updateKeyframe = () => {
  return async (data: UpdateKeyframeRequestValues) => {
    const { uuid, values } = data;
    return axiosClient
      .put(`/v1/keyframe/${uuid}`, values, {
        headers: JSON_HEADERS,
      })
      .then((res) => {
        return res.data;
      });
  };
};

export const useUpdateKeyframe = () => {
  return useMutation<
    ApiResponse<{ keyframe: Keyframe }>,
    Error,
    UpdateKeyframeRequestValues
  >({
    mutationFn: updateKeyframe(),
    mutationKey: [UPDATE_KEYFRAME_MUTATION_KEY],
  });
};
