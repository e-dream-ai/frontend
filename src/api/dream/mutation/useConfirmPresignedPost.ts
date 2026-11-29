import { useMutation } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import { ApiResponse } from "@infinidream/shared/types/api.types";
import { Dream } from "@infinidream/shared/types/dream.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import { ConfirmDreamFormValues } from "@/schemas/confirm-dream.schema";

export const CONFIRM_PRESIGNED_POST_MUTATION_KEY = "confirmPresignedPost";

const confirmPresignedPost = () => {
  return async ({ uuid, name, extension }: ConfirmDreamFormValues) => {
    return axiosClient
      .post(
        `/v1/dream/${uuid}/confirm-presigned-post`,
        { name, extension },
        {
          headers: JSON_HEADERS,
        },
      )
      .then((res) => {
        return res.data;
      });
  };
};

/**
 * Confirms presigned post, use useCreatePresignedPost to create presigned post and useUploadFilePresignedPost to upload file before use this hook
 * @returns UseMutationResult
 */
export const useConfirmPresignedPost = () => {
  return useMutation<
    ApiResponse<{ dream: Dream }>,
    Error,
    ConfirmDreamFormValues
  >(confirmPresignedPost(), {
    mutationKey: [CONFIRM_PRESIGNED_POST_MUTATION_KEY],
  });
};
