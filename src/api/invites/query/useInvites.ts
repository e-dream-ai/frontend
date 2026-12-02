import { useQuery } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import { PAGINATION } from "@infinidream/shared/constants/pagination.constants";
import useAuth from "@infinidream/shared/hooks/useAuth";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import type { Invite } from "@infinidream/shared/types/invite.types";

export const INVITES_QUERY_KEY = "getInvites";

type QueryFunctionParams = {
  take: number;
  skip: number;
};

const getInvites = ({ take, skip }: QueryFunctionParams) => {
  return async () =>
    axiosClient
      .get(`/v1/invite`, {
        params: {
          take,
          skip,
        },
        headers: JSON_HEADERS,
      })
      .then((res) => res.data);
};

type HookParams = {
  page?: number;
};

export const useInvites = ({ page = 0 }: HookParams) => {
  const take = PAGINATION.TAKE;
  const skip = page * take;
  const { user } = useAuth();
  return useQuery<ApiResponse<{ invites: Invite[]; count: number }>, Error>({
    queryKey: [INVITES_QUERY_KEY, page],
    queryFn: getInvites({ take, skip }),
    enabled: Boolean(user),
  });
};
