import { useMutation } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { User } from "@infinidream/shared/types/auth.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import type { AuthenticateValues } from "@/schemas/authenticate.schema";

export const AUTHENTICATE_MUTATION_KEY = "authenticate";

const authenticate = async (values: AuthenticateValues) => {
  return axiosClient
    .get(`/v2/auth/callback`, {
      headers: JSON_HEADERS,
      params: {
        code: values.code,
      },
    })
    .then((res) => {
      return res.data;
    });
};

export const useAuthenticate = () => {
  return useMutation<ApiResponse<{ user: User }>, Error, AuthenticateValues>({
    mutationFn: authenticate,
    mutationKey: [AUTHENTICATE_MUTATION_KEY],
  });
};

export default useAuthenticate;
