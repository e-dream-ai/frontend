import { useMutation } from "@tanstack/react-query";
import type { ApiResponse } from "../../types/api.types";
import { axiosClient } from "../../client/axios.client";

export const LOGOUT_MUTATION_KEY = "logout";

type LogoutResponse = ApiResponse<unknown>;

const logout = () =>
  axiosClient.get<LogoutResponse>(`/v2/auth/logout`).then((res) => res.data);

export const useLogout = () =>
  useMutation<LogoutResponse, Error>({
    mutationFn: logout,
    mutationKey: [LOGOUT_MUTATION_KEY],
  });

export default useLogout;
