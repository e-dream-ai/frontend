import { useMutation } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import type { RefreshMultipartUpload } from "@infinidream/shared/types/dream.types";
import type { CancelTokenSource } from "axios";
import type { RefreshMultipartUploadUrlFormValues } from "@infinidream/shared/schemas/multipart-upload";

export const REFRESH_MULTIPART_UPLOAD_URL_MUTATION_KEY =
  "refreshMultipartUploadUrl";

type RefreshMultipartUploadUrlProps = {
  cancelTokenSource?: CancelTokenSource;
};

const refreshMultipartUploadUrl = ({
  cancelTokenSource,
}: RefreshMultipartUploadUrlProps) => {
  return async ({ uuid, ...params }: RefreshMultipartUploadUrlFormValues) => {
    return axiosClient
      .post(`/v1/dream/${uuid}/refresh-multipart-upload-url`, params, {
        headers: JSON_HEADERS,
        cancelToken: cancelTokenSource?.token,
      })
      .then((res) => {
        return res.data;
      });
  };
};

/**
 * Refresh multipart upload
 * @returns UseMutationResult
 */
export const useRefreshMultipartUploadUrl = ({
  cancelTokenSource,
}: {
  cancelTokenSource?: CancelTokenSource;
}) => {
  return useMutation<
    ApiResponse<RefreshMultipartUpload>,
    Error,
    RefreshMultipartUploadUrlFormValues
  >({
    mutationFn: refreshMultipartUploadUrl({ cancelTokenSource }),
    mutationKey: [REFRESH_MULTIPART_UPLOAD_URL_MUTATION_KEY],
  });
};
