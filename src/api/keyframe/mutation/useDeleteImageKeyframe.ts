import { useMutation } from "@tanstack/react-query";
import {
  ContentType,
  getRequestHeaders,
} from "@infinidream/shared/constants/auth.constants";
import { ApiResponse } from "@infinidream/shared/types/api.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";

export const DELETE_IMAGE_KEYFRAME_MUTATION_KEY = "deleteImageKeyframe";

const deleteImageKeyframe = () => {
  return async (uuid: string) => {
    return axiosClient
      .delete(`/v1/keyframe/${uuid}/image`, {
        headers: getRequestHeaders({
          contentType: ContentType.none,
        }),
      })
      .then((res) => {
        return res.data;
      });
  };
};

export const useDeleteImageKeyframe = () => {
  return useMutation<ApiResponse<unknown>, Error, string>(
    deleteImageKeyframe(),
    {
      mutationKey: [DELETE_IMAGE_KEYFRAME_MUTATION_KEY],
    },
  );
};
