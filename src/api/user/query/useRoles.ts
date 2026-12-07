import { useQuery } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import { PAGINATION } from "@infinidream/shared/constants/pagination.constants";
import useAuth from "@infinidream/shared/hooks/useAuth";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { Role } from "@infinidream/shared/types/auth.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";

export const ROLES_QUERY_KEY = "getRoles";

type QueryFunctionParams = {
  take: number;
  skip: number;
  search?: string;
};

const getRoles = ({ take, skip, search }: QueryFunctionParams) => {
  return async () =>
    axiosClient
      .get(`/v1/user/roles`, {
        params: {
          take,
          skip,
          search,
        },
        headers: JSON_HEADERS,
      })
      .then((res) => res.data);
};

type HookParams = {
  page?: number;
  take?: number;
  search?: string;
};

export const useRoles = ({
  page = 0,
  search,
  take = PAGINATION.TAKE,
}: HookParams) => {
  take = Math.min(take, PAGINATION.TAKE);
  const skip = page * take;
  const { user } = useAuth();
  return useQuery<ApiResponse<{ roles: Role[]; count: number }>, Error>({
    queryKey: [ROLES_QUERY_KEY, page, search, take],
    queryFn: getRoles({ take, skip, search }),
    enabled: Boolean(user),
  });
};
