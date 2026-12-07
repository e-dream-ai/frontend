import {
  nextPageByCount,
  usePagedInfiniteQuery,
} from "@infinidream/shared/api/shared/pagination";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import { PAGINATION } from "@infinidream/shared/constants/pagination.constants";
import useAuth from "@infinidream/shared/hooks/useAuth";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type {
  FeedItem,
  FeedItemFilterType,
  RequestFeedItemType,
} from "@/types/feed.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";

export const FEED_QUERY_KEY = "getFeed";

type QueryFunctionParams = {
  take: number;
  skip: number;
  search?: string;
  userUUID?: string;
  type?: FeedItemFilterType;
  onlyHidden?: boolean;
  mediaType?: "image" | "video";
};

const getFeed = ({
  take,
  skip,
  userUUID,
  search,
  type,
  onlyHidden,
  mediaType,
}: QueryFunctionParams) => {
  return async () =>
    axiosClient
      .get(`/v1/feed`, {
        params: {
          take,
          skip,
          userUUID,
          search,
          type,
          onlyHidden,
          mediaType,
        },
        headers: JSON_HEADERS,
      })
      .then((res) => res.data);
};

type HookParams = {
  page?: number;
  userUUID?: string;
  search?: string;
  type?: FeedItemFilterType;
  mediaType?: "image" | "video";
};

export function isRequestFeedItemType(
  value?: FeedItemFilterType,
): value is RequestFeedItemType {
  return value === "playlist" || value === "dream";
}

export const useFeed = ({ search, userUUID, type, mediaType }: HookParams) => {
  const { user } = useAuth();
  const take = PAGINATION.TAKE;
  // Don't send onlyHidden if is not needed
  const onlyHidden = type === "hidden" ? true : undefined;
  let feedItemType: FeedItemFilterType;
  if (isRequestFeedItemType(type)) {
    feedItemType = type;
  }

  return usePagedInfiniteQuery<
    ApiResponse<{ feed: FeedItem[]; count: number }>,
    Error
  >({
    queryKey: [FEED_QUERY_KEY, search, type, userUUID, mediaType],
    queryFn: ({ pageParam }) =>
      getFeed({
        take,
        skip: pageParam * take,
        userUUID,
        // If search is empty don't sent it
        search: search?.trim() || undefined,
        type: feedItemType,
        onlyHidden,
        mediaType,
      })(),
    enabled: Boolean(user),
    getNextPageParam: nextPageByCount<
      ApiResponse<{ feed: FeedItem[]; count: number }>
    >(
      (page) => page.data?.feed?.length ?? 0,
      (page) => page.data?.count ?? 0,
    ),
  });
};
