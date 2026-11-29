import { useInfiniteQuery } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import { PAGINATION } from "@infinidream/shared/constants/pagination.constants";
import useAuth from "@infinidream/shared/hooks/useAuth";
import { ApiResponse } from "@infinidream/shared/types/api.types";
import { User } from "@infinidream/shared/types/auth.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import { RoleType } from "@infinidream/shared/types/role.types";

export const USERS_INFINITE_QUERY_KEY = "getInfiniteUsers";

type QueryFunctionParams = {
  take: number;
  skip: number;
  search?: string;
  role?: RoleType;
};

const getInfiniteUsers = ({
  take,
  skip,
  search,
  role,
}: QueryFunctionParams) => {
  return async () =>
    axiosClient
      .get(`/v1/user`, {
        params: {
          take,
          skip,
          search,
          role,
        },
        headers: JSON_HEADERS,
      })
      .then((res) => res.data);
};

type HookParams = {
  page?: number;
  take?: number;
  search?: string;
  role?: RoleType;
};

export const useInfiniteUsers = ({
  search,
  take = PAGINATION.TAKE,
  role,
}: HookParams) => {
  take = PAGINATION.TAKE;
  const { user } = useAuth();
  return useInfiniteQuery<ApiResponse<{ users: User[]; count: number }>, Error>(
    [USERS_INFINITE_QUERY_KEY, search, role],
    ({ pageParam = 0 }) =>
      getInfiniteUsers({ take, skip: pageParam * take, search, role })(),
    {
      enabled: Boolean(user),
      getNextPageParam: (lastPage, allPages) => {
        const totalItems = lastPage.data?.count ?? 0;
        const currentItemCount = allPages.reduce(
          (total, page) => total + (page?.data?.users?.length ?? 0),
          0,
        );

        // Check if there are more items to load
        return currentItemCount < totalItems ? allPages.length : undefined;
      },
    },
  );
};
