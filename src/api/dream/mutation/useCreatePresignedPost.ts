import { useMutation } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import { ApiResponse } from "@infinidream/shared/types/api.types";
import { PresignedPost } from "@infinidream/shared/types/dream.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import { CreatePresignedDreamFormValues } from "@/schemas/create-presigned-dream.schema";

export const CREATE_PRESIGNED_POST_MUTATION_KEY = "createPresignedPost";

const createPresignedPost = () => {
  return async (params: CreatePresignedDreamFormValues) => {
    return axiosClient
      .post(`/v1/dream/create-presigned-post`, params, {
        headers: JSON_HEADERS,
      })
      .then((res) => {
        return res.data;
      });
  };
};

/**
 * Creates presigned post, use useUploadFilePresignedPost to upload files and useConfirmPresignedPost to confirm upload
 * @returns UseMutationResult
 */
export const useCreatePresignedPost = () => {
  return useMutation<
    ApiResponse<PresignedPost>,
    Error,
    CreatePresignedDreamFormValues
  >(createPresignedPost(), {
    mutationKey: [CREATE_PRESIGNED_POST_MUTATION_KEY],
  });
};
