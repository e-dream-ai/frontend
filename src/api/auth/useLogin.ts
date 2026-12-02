import { useMutation } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import type { LoginFormValues } from "@/schemas/login.schema";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { User } from "@infinidream/shared/types/auth.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";

export const LOGIN_MUTATION_KEY = "login";

const login = async (values: LoginFormValues) => {
  return axiosClient
    .post(`/v2/auth/login`, values, {
      headers: JSON_HEADERS,
    })
    .then((res) => {
      return res.data;
    });
};

export const useLogin = () => {
  return useMutation<ApiResponse<{ user: User }>, Error, LoginFormValues>({
    mutationFn: login,
    mutationKey: [LOGIN_MUTATION_KEY],
  });
};

export default useLogin;
