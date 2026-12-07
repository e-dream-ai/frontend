import { useMutation } from "@tanstack/react-query";
import {
  ContentType,
  getRequestHeaders,
} from "@infinidream/shared/constants/auth.constants";
import type { FileFormValues } from "@/schemas/file.schema";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { User } from "@infinidream/shared/types/auth.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import { createImageFormData } from "@infinidream/shared/utils/image-encode/image-encode";

type MutateFunctionParams = {
  uuid?: string;
};

export const UPDATE_USER_AVATAR_MUTATION_KEY = "updateUserAvatar";

const updateUserAvatar = ({ uuid }: MutateFunctionParams) => {
  return async (params: FileFormValues) => {
    const formData = await createImageFormData(params?.file, "avatar");

    return axiosClient
      .put(`/v1/user/${uuid}/avatar`, formData, {
        headers: getRequestHeaders({
          contentType: ContentType.none,
        }),
      })
      .then((res) => {
        return res.data;
      });
  };
};

export const useUpdateUserAvatar = ({ uuid }: { uuid?: string }) => {
  return useMutation<ApiResponse<{ user: User }>, Error, FileFormValues>({
    mutationFn: updateUserAvatar({ uuid }),
    mutationKey: [UPDATE_USER_AVATAR_MUTATION_KEY],
  });
};
