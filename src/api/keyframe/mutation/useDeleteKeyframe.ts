import { useMutation } from "@tanstack/react-query";
import {
  ContentType,
  getRequestHeaders,
} from "@infinidream/shared/constants/auth.constants";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { Keyframe } from "@infinidream/shared/types/keyframe.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";

export const DELETE_KEYFRAME_MUTATION_KEY = "deleteKeyframe";

const deleteKeyframe = () => {
  return async (uuid: string) => {
    return axiosClient
      .delete(`/v1/keyframe/${uuid}`, {
        headers: getRequestHeaders({
          contentType: ContentType.none,
        }),
      })
      .then((res) => {
        return res.data;
      });
  };
};

export const useDeleteKeyframe = () => {
  return useMutation<ApiResponse<{ keyframe: Keyframe }>, Error, string>({
    mutationFn: deleteKeyframe(),
    mutationKey: [DELETE_KEYFRAME_MUTATION_KEY],
  });
};
