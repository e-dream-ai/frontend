import { useMutation } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import type { CreatePasswordResetFormValues } from "@/schemas/forgot-password.schema";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { User } from "@infinidream/shared/types/auth.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";

export const CREATE_PASSWORD_RESET_MUTATION_KEY = "createPasswordReset";

const createPasswordReset = async (values: CreatePasswordResetFormValues) => {
  return axiosClient
    .post(`/v2/auth/create-password-reset`, values, {
      headers: JSON_HEADERS,
    })
    .then((res) => {
      return res.data;
    });
};

export const useCreatePasswordReset = () => {
  return useMutation<ApiResponse<User>, Error, CreatePasswordResetFormValues>({
    mutationFn: createPasswordReset,
    mutationKey: [CREATE_PASSWORD_RESET_MUTATION_KEY],
  });
};

export default useCreatePasswordReset;
