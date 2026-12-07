import { useMutation } from "@tanstack/react-query";
import {
  ContentType,
  getRequestHeaders,
} from "@infinidream/shared/constants/auth.constants";
import type { ProfileFormRequest } from "@/schemas/profile.schema";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { User } from "@infinidream/shared/types/auth.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";

export const UPDATE_USER_MUTATION_KEY = "updateUser";

const updateUser = ({ uuid }: { uuid?: string }) => {
  return async (params: ProfileFormRequest) => {
    return axiosClient
      .put(`/v1/user/${uuid}`, params, {
        headers: getRequestHeaders({
          contentType: ContentType.none,
        }),
      })
      .then((res) => {
        return res.data;
      });
  };
};

type HookProps = {
  uuid?: string;
};

export const useUpdateUser = ({ uuid }: HookProps) => {
  return useMutation<ApiResponse<{ user: User }>, Error, ProfileFormRequest>({
    mutationFn: updateUser({ uuid }),
    mutationKey: [UPDATE_USER_MUTATION_KEY],
  });
};
