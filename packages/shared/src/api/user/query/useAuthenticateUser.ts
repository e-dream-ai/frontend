import { useQuery } from "@tanstack/react-query";
import { JSON_HEADERS } from "../../../constants/auth.constants";
import type { ApiResponse } from "../../../types/api.types";
import type { User } from "../../../types/auth.types";
import { axiosClient } from "../../../client/axios.client";

export const AUTHENTICATE_USER_QUERY_KEY = "getAuthenticatedUser";

type AuthenticatedUserResponse = ApiResponse<{ user: User }>;

const getAuthenticatedUser = () =>
  axiosClient
    .get<AuthenticatedUserResponse>(`/v2/auth/authenticate`, {
      headers: JSON_HEADERS,
    })
    .then((res) => res.data);

export const useAuthenticateUser = () => {
  return useQuery<AuthenticatedUserResponse, Error>(
    [AUTHENTICATE_USER_QUERY_KEY],
    getAuthenticatedUser,
    {
      /**
       * Make sure is only called on page load and with no retries
       */
      enabled: false,
      retry: false,
      // Disable caching for authentication
      cacheTime: 0,
      // Ensure we always get fresh data
      staleTime: 0,
    },
  );
};
