import { useInfiniteQuery } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import { PAGINATION } from "@infinidream/shared/constants/pagination.constants";
import useAuth from "@infinidream/shared/hooks/useAuth";
import { ApiResponse } from "@infinidream/shared/types/api.types";
import { FeedItem } from "@/types/feed.types";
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
  return useInfiniteQuery<
    ApiResponse<{ feed: FeedItem[]; count: number }>,
    Error
  >(
    [RANKED_FEED_QUERY_KEY, search],
    ({ pageParam = 0 }) =>
      getRankedFeed({ take, skip: pageParam * take, search })(),
    {
      enabled: Boolean(user),
      getNextPageParam: (lastPage, allPages) => {
        const totalItems = lastPage.data?.count ?? 0;
        const currentItemCount = allPages.reduce(
          (total, page) => total + (page?.data?.feed?.length ?? 0),
          0,
        );

        // Check if there are more items to load
        return currentItemCount < totalItems ? allPages.length : undefined;
      },
    },
  );
};
