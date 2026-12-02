import { useMutation } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import type { CancelTokenSource } from "axios";
import type {
  InitKeyframeImageMultipartUploadFormValues,
  InitKeyframeImageMultipartUploadResponse,
} from "@/schemas/update-keyframe.schema";

export const INIT_KEYFRAME_IMAGE_MULTIPART_UPLOAD_MUTATION_KEY =
  "initKeyframeImageMultipartUpload";

type CreateMultipartUploadProps = {
  cancelTokenSource?: CancelTokenSource;
};

const initKeyframeImageMultipartUpload = ({
  cancelTokenSource,
}: CreateMultipartUploadProps) => {
  return async (data: InitKeyframeImageMultipartUploadFormValues) => {
    const { uuid, values } = data;
    return axiosClient
      .post(`/v1/keyframe/${uuid}/image/init`, values, {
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
export const useInitKeyframeImageMultipartUpload = ({
  cancelTokenSource,
}: {
  cancelTokenSource?: CancelTokenSource;
}) => {
  return useMutation<
    ApiResponse<InitKeyframeImageMultipartUploadResponse>,
    Error,
    InitKeyframeImageMultipartUploadFormValues
  >({
    mutationFn: initKeyframeImageMultipartUpload({ cancelTokenSource }),
    mutationKey: [INIT_KEYFRAME_IMAGE_MULTIPART_UPLOAD_MUTATION_KEY],
  });
};
