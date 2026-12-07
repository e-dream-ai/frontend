import { useQuery } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import { PAGINATION } from "@infinidream/shared/constants/pagination.constants";
import useAuth from "@infinidream/shared/hooks/useAuth";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { User } from "@infinidream/shared/types/auth.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import type { RoleType } from "@infinidream/shared/types/role.types";

export const USERS_QUERY_KEY = "getUsers";

type QueryFunctionParams = {
  take: number;
  skip: number;
  search?: string;
  role?: RoleType;
};

const getUsers = ({ take, skip, search, role }: QueryFunctionParams) => {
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

export const useUsers = ({
  page = 0,
  search,
  take = PAGINATION.TAKE,
  role,
}: HookParams) => {
  take = PAGINATION.TAKE;
  const skip = page * take;
  const { user } = useAuth();
  return useQuery<ApiResponse<{ users: User[]; count: number }>, Error>({
    queryKey: [USERS_QUERY_KEY, page, search, take, role],
    queryFn: getUsers({ take, skip, search, role }),
    enabled: Boolean(user),
  });
};
