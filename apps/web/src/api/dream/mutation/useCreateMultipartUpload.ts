import { useMutation } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import { ApiResponse } from "@infinidream/shared/types/api.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import { MultipartUpload } from "@infinidream/shared/types/dream.types";
import { CancelTokenSource } from "axios";
import { CreateMultipartUploadFormValues } from "@infinidream/shared/schemas/multipart-upload";

export const CREATE_MULTIPART_UPLOAD_MUTATION_KEY = "createMultipartUpload";

type CreateMultipartUploadProps = {
  cancelTokenSource?: CancelTokenSource;
};

const createMultipartUpload = ({
  cancelTokenSource,
}: CreateMultipartUploadProps) => {
  return async (params: CreateMultipartUploadFormValues) => {
    return axiosClient
      .post(`/v1/dream/create-multipart-upload`, params, {
        headers: JSON_HEADERS,
        cancelToken: cancelTokenSource?.token,
      })
      .then((res) => {
        return res.data;
      });
  };
};

/**
 * Creates multipart upload
 * @returns UseMutationResult
 */
export const useCreateMultipartUpload = ({
  cancelTokenSource,
}: {
  cancelTokenSource?: CancelTokenSource;
}) => {
  return useMutation<
    ApiResponse<MultipartUpload>,
    Error,
    CreateMultipartUploadFormValues
  >({
    mutationFn: createMultipartUpload({ cancelTokenSource }),
    mutationKey: [CREATE_MULTIPART_UPLOAD_MUTATION_KEY],
  });
};
