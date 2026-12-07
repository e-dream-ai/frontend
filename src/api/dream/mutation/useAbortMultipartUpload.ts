import { useMutation } from "@tanstack/react-query";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { Dream } from "@infinidream/shared/types/dream.types";
import type { AbortMultipartUploadFormValues } from "@infinidream/shared/schemas/multipart-upload";

export const ABORT_MULTIPART_UPLOAD_MUTATION_KEY = "abortMultipartUpload";

const abortMultipartUpload = () => {
  return async ({ uuid, ...params }: AbortMultipartUploadFormValues) => {
    return axiosClient
      .post(`/v1/dream/${uuid}/abort-multipart-upload`, params, {
        headers: JSON_HEADERS,
      })
      .then((res) => {
        return res.data;
      });
  };
};

/**
 * Aborts multipart upload
 * @returns UseMutationResult
 */
export const useAbortMultipartUpload = () => {
  return useMutation<
    ApiResponse<{ dream: Dream }>,
    Error,
    AbortMultipartUploadFormValues
  >({
    mutationFn: abortMultipartUpload(),
    mutationKey: [ABORT_MULTIPART_UPLOAD_MUTATION_KEY],
  });
};
