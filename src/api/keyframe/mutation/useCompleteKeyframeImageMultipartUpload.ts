import { useMutation } from "@tanstack/react-query";
import type { CancelTokenSource } from "axios";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { CompleteKeyframeImageMultipartUploadFormValues } from "@/schemas/update-keyframe.schema";

export const COMPLETE_KEYFRAME_IMAGE_MULTIPART_UPLOAD_MUTATION_KEY =
  "completeKeyframeImageMultipartUpload";

type CompleteMultipartUploadProps = {
  cancelTokenSource?: CancelTokenSource;
};

const completeKeyframeImageMultipartUpload = ({
  cancelTokenSource,
}: CompleteMultipartUploadProps) => {
  return async ({
    uuid,
    values,
  }: CompleteKeyframeImageMultipartUploadFormValues) => {
    return axiosClient
      .post(`/v1/keyframe/${uuid}/image/complete`, values, {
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
export const useCompleteKeyframeImageMultipartUpload = ({
  cancelTokenSource,
}: {
  cancelTokenSource?: CancelTokenSource;
}) => {
  return useMutation<
    ApiResponse<unknown>,
    Error,
    CompleteKeyframeImageMultipartUploadFormValues
  >({
    mutationFn: completeKeyframeImageMultipartUpload({ cancelTokenSource }),
    mutationKey: [COMPLETE_KEYFRAME_IMAGE_MULTIPART_UPLOAD_MUTATION_KEY],
  });
};
