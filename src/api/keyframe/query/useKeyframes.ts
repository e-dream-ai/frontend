import { useQuery } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import { PAGINATION } from "@infinidream/shared/constants/pagination.constants";
import useAuth from "@infinidream/shared/hooks/useAuth";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { Keyframe } from "@infinidream/shared/types/keyframe.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import type { RoleType } from "@infinidream/shared/types/role.types";

export const KEYFRAMES_QUERY_KEY = "getKeyframes";

type QueryFunctionParams = {
  take: number;
  skip: number;
  search?: string;
};

const getKeyframes = ({ take, skip, search }: QueryFunctionParams) => {
  return async () =>
    axiosClient
      .get(`/v1/keyframe`, {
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
  role?: RoleType;
};

export const useKeyframes = ({
  page = 0,
  search,
  take = PAGINATION.TAKE,
}: HookParams) => {
  take = PAGINATION.TAKE;
  const skip = page * take;
  const { user } = useAuth();
  return useQuery<ApiResponse<{ keyframes: Keyframe[]; count: number }>, Error>(
    {
      queryKey: [KEYFRAMES_QUERY_KEY, page, search, take],
      queryFn: getKeyframes({ take, skip, search }),
      enabled: Boolean(user),
    },
  );
};
