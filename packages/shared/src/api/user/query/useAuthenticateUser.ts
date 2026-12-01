import { queryOptions, useQuery } from "@tanstack/react-query";
import type { AxiosRequestConfig } from "axios";
import { JSON_HEADERS } from "../../../constants/auth.constants";
import type { ApiResponse } from "../../../types/api.types";
import type { User } from "../../../types/auth.types";
import { axiosClient } from "../../../client/axios.client";

export const AUTHENTICATE_USER_QUERY_KEY = "getAuthenticatedUser";

type AuthenticatedUserResponse = ApiResponse<{ user: User }>;

const getAuthenticatedUser = (config?: AxiosRequestConfig) =>
  axiosClient
    .get<AuthenticatedUserResponse>(`/v2/auth/authenticate`, {
      headers: JSON_HEADERS,
      ...config,
    })
    .then((res) => res.data);

export const authenticatedUserQuery = (config?: AxiosRequestConfig) =>
  queryOptions({
    queryKey: [AUTHENTICATE_USER_QUERY_KEY],
    queryFn: () => getAuthenticatedUser(config),
    retry: false,
    gcTime: 0,
    staleTime: 0,
  });

export const useAuthenticateUser = () =>
  useQuery({ ...authenticatedUserQuery(), enabled: false });
