import { useMutation } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import { VerifyEmailRequestValues } from "@/schemas/verify-email.schema";
import { ApiResponse } from "@infinidream/shared/types/api.types";
import { User } from "@infinidream/shared/types/auth.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";

export const VERIFY_EMAIL_MUTATION_KEY = "verifyEmail";

const verifyEmail = async (values: VerifyEmailRequestValues) => {
  return axiosClient
    .post(`/v1/auth/code`, values, {
      headers: JSON_HEADERS,
    })
    .then((res) => {
      return res.data;
    });
};

export const useVerifyEmail = () => {
  return useMutation<ApiResponse<User>, Error, VerifyEmailRequestValues>(
    verifyEmail,
    {
      mutationKey: [VERIFY_EMAIL_MUTATION_KEY],
    },
  );
};

export default useVerifyEmail;
