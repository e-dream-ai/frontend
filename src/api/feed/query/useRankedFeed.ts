import {
  nextPageByCount,
  usePagedInfiniteQuery,
} from "@infinidream/shared/api/shared/pagination";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import { PAGINATION } from "@infinidream/shared/constants/pagination.constants";
import useAuth from "@infinidream/shared/hooks/useAuth";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { FeedItem } from "@/types/feed.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";

export const RANKED_FEED_QUERY_KEY = "getRankedFeed";

type QueryFunctionParams = {
  take: number;
  skip: number;
  search?: string;
};

const getRankedFeed = ({ take, skip, search }: QueryFunctionParams) => {
  return async () =>
    axiosClient
      .get(`/v1/feed/ranked`, {
        params: {
          take,
          skip,
          ...(search?.trim() && { search: search.trim() }),
        },
        headers: JSON_HEADERS,
      })
      .then((res) => res.data);
};

type UseRankedFeedParams = {
  search?: string;
};

export const useRankedFeed = ({ search }: UseRankedFeedParams = {}) => {
  const take = PAGINATION.TAKE;
  const { user } = useAuth();
  return usePagedInfiniteQuery<
    ApiResponse<{ feed: FeedItem[]; count: number }>,
    Error
  >({
    queryKey: [RANKED_FEED_QUERY_KEY, search],
    queryFn: ({ pageParam }) =>
      getRankedFeed({ take, skip: pageParam * take, search })(),
    enabled: Boolean(user),
    getNextPageParam: nextPageByCount<
      ApiResponse<{ feed: FeedItem[]; count: number }>
    >(
      (page) => page.data?.feed?.length ?? 0,
      (page) => page.data?.count ?? 0,
    ),
  });
};
