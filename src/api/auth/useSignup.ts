import { useMutation } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import type { SignupRequestValues } from "@/schemas/signup.schema";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";

export const SIGNUP_MUTATION_KEY = "signup";

const signup = async (values: SignupRequestValues) => {
  return axiosClient
    .post(`/v2/auth/signup`, values, {
      headers: JSON_HEADERS,
    })
    .then((res) => {
      return res.data;
    });
};

export const useSignup = () => {
  return useMutation<ApiResponse<object>, Error, SignupRequestValues>({
    mutationFn: signup,
    mutationKey: [SIGNUP_MUTATION_KEY],
  });
};

export default useSignup;
