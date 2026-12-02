import { useMutation } from "@tanstack/react-query";
import {
  ContentType,
  getRequestHeaders,
} from "@infinidream/shared/constants/auth.constants";
import type { FileFormValues } from "@/schemas/file.schema";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { Dream } from "@infinidream/shared/types/dream.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import { createImageFormData } from "@infinidream/shared/utils/image-encode/image-encode";

type MutateFunctionParams = {
  uuid?: string;
};

export const UPDATE_THUMBNAIL_DREAM_MUTATION_KEY = "updateThumbnailDream";

const updateThumbnailDream = ({ uuid }: MutateFunctionParams) => {
  return async (params: FileFormValues) => {
    const formData = await createImageFormData(params?.file, "thumbnail");

    return axiosClient
      .put(`/v1/dream/${uuid}/thumbnail`, formData, {
        headers: getRequestHeaders({
          contentType: ContentType.none,
        }),
      })
      .then((res) => {
        return res.data;
      });
  };
};

export const useUpdateThumbnailDream = (uuid?: string) => {
  return useMutation<ApiResponse<{ dream: Dream }>, Error, FileFormValues>({
    mutationFn: updateThumbnailDream({ uuid }),
    mutationKey: [UPDATE_THUMBNAIL_DREAM_MUTATION_KEY],
  });
};
