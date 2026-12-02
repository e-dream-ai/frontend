import { useMutation } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import type { ConfirmForgotPasswordRequestValues } from "@/schemas/confirm-forgot-password.schema";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { User } from "@infinidream/shared/types/auth.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";

export const CONFIRM_FORGOT_PASSWORD_MUTATION_KEY = "confirmForgotPassword";

const confirmForgotPassowrd = async (
  values: ConfirmForgotPasswordRequestValues,
) => {
  return axiosClient
    .post(`/v1/auth/confirm-forgot-password`, values, {
      headers: JSON_HEADERS,
    })
    .then((res) => {
      return res.data;
    });
};

export const useConfirmForgotPassword = () => {
  return useMutation<
    ApiResponse<User>,
    Error,
    ConfirmForgotPasswordRequestValues
  >({
    mutationFn: confirmForgotPassowrd,
    mutationKey: [CONFIRM_FORGOT_PASSWORD_MUTATION_KEY],
  });
};

export default useConfirmForgotPassword;
