import { useMutation } from "@tanstack/react-query";
import type { CancelTokenSource } from "axios";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { Dream } from "@infinidream/shared/types/dream.types";
import type { CompleteMultipartUploadFormValues } from "@infinidream/shared/schemas/multipart-upload";

export const COMPLETE_MULTIPART_UPLOAD_MUTATION_KEY = "completeMultipartUpload";

type CompleteMultipartUploadProps = {
  cancelTokenSource?: CancelTokenSource;
};

const completeMultipartUpload = ({
  cancelTokenSource,
}: CompleteMultipartUploadProps) => {
  return async ({ uuid, ...params }: CompleteMultipartUploadFormValues) => {
    return axiosClient
      .post(`/v1/dream/${uuid}/complete-multipart-upload`, params, {
        headers: JSON_HEADERS,
        cancelToken: cancelTokenSource?.token,
      })
      .then((res) => {
        return res.data;
      });
  };
};

/**
 * Completes multipart upload
 * @returns UseMutationResult
 */
export const useCompleteMultipartUpload = ({
  cancelTokenSource,
}: {
  cancelTokenSource?: CancelTokenSource;
}) => {
  return useMutation<
    ApiResponse<{ dream: Dream }>,
    Error,
    CompleteMultipartUploadFormValues
  >({
    mutationFn: completeMultipartUpload({ cancelTokenSource }),
    mutationKey: [COMPLETE_MULTIPART_UPLOAD_MUTATION_KEY],
  });
};
