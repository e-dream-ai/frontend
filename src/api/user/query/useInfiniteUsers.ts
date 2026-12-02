import {
  nextPageByCount,
  usePagedInfiniteQuery,
} from "@infinidream/shared/api/shared/pagination";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import { PAGINATION } from "@infinidream/shared/constants/pagination.constants";
import useAuth from "@infinidream/shared/hooks/useAuth";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { User } from "@infinidream/shared/types/auth.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import type { RoleType } from "@infinidream/shared/types/role.types";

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
  return usePagedInfiniteQuery<
    ApiResponse<{ users: User[]; count: number }>,
    Error
  >({
    queryKey: [USERS_INFINITE_QUERY_KEY, search, role],
    queryFn: ({ pageParam }) =>
      getInfiniteUsers({ take, skip: pageParam * take, search, role })(),
    enabled: Boolean(user),
    getNextPageParam: nextPageByCount<
      ApiResponse<{ users: User[]; count: number }>
    >(
      (page) => page.data?.users?.length ?? 0,
      (page) => page.data?.count ?? 0,
    ),
  });
};
