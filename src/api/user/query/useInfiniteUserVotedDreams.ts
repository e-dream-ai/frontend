import { usePagedInfiniteQuery } from "@infinidream/shared/api/shared/pagination";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import { PAGINATION } from "@infinidream/shared/constants/pagination.constants";
import useAuth from "@infinidream/shared/hooks/useAuth";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import type { Dream } from "@infinidream/shared/types/dream.types";
import type { VoteType } from "@/types/vote.types";

export const USER_INFINITE_VOTED_DREAMS_QUERY_KEY =
  "getInfiniteUserVotedDreams";

type QueryFunctionParams = {
  take: number;
  skip: number;
  userUUID?: string;
  type?: VoteType;
  search?: string;
};

const getInfiniteUserVotedDreams = ({
  take,
  skip,
  userUUID,
  type,
  search,
}: QueryFunctionParams) => {
  return async () =>
    axiosClient
      .get(`/v1/user/${userUUID}/votes`, {
        params: {
          take,
          skip,
          type,
          search: search || undefined,
        },
        headers: JSON_HEADERS,
      })
      .then((res) => res.data);
};

type HookParams = {
  userUUID?: string;
  type?: VoteType;
  search?: string;
};

export const useInfiniteUserVotedDreams = ({
  userUUID,
  type,
  search,
}: HookParams) => {
  const { user } = useAuth();
  const take = PAGINATION.TAKE;

  return usePagedInfiniteQuery<
    ApiResponse<{ dreams: Dream[]; count: number }>,
    Error
  >({
    queryKey: [USER_INFINITE_VOTED_DREAMS_QUERY_KEY, type, userUUID, search],
    queryFn: ({ pageParam }) =>
      getInfiniteUserVotedDreams({
        take,
        skip: pageParam * take,
        userUUID,
        type,
        search,
      })(),
    enabled: Boolean(user),
    getNextPageParam: () => undefined,
  });
};
