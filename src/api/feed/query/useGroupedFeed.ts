import { useEffect } from "react";
import { usePagedInfiniteQuery } from "@infinidream/shared/api/shared/pagination";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import { PAGINATION } from "@infinidream/shared/constants/pagination.constants";
import useAuth from "@infinidream/shared/hooks/useAuth";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type {
  FeedItemFilterType,
  FeedOrphansFilter,
  RequestFeedItemType,
} from "@/types/feed.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import type {
  GroupedFeedData,
  GroupedFeedResponse,
} from "@/helpers/groupedFeed.helpers";
import {
  dedupeGroupedFeedPages,
  getGroupedFeedNextPageParam,
  shouldAutoFetchGroupedFeed,
} from "@/helpers/groupedFeed.helpers";

export const GROUPED_FEED_QUERY_KEY = "getGroupedFeed";

const ORPHANS_BY_FILTER: Partial<
  Record<FeedItemFilterType, FeedOrphansFilter>
> = {
  all: "hide",
  orphans: "only",
};

type QueryFunctionParams = {
  take: number;
  skip: number;
  search?: string;
  userUUID?: string;
  type?: FeedItemFilterType;
  onlyHidden?: boolean;
  mediaType?: "image" | "video";
  orphans?: FeedOrphansFilter;
};

const getGroupedFeed = ({
  take,
  skip,
  userUUID,
  search,
  type,
  onlyHidden,
  mediaType,
  orphans,
}: QueryFunctionParams) => {
  return async () =>
    axiosClient
      .get(`/v1/feed/grouped`, {
        params: {
          take,
          skip,
          userUUID,
          search,
          type,
          onlyHidden,
          mediaType,
          orphans,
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
  showVirtualPlaylists: boolean;
};

export function isRequestFeedItemType(
  value?: FeedItemFilterType,
): value is RequestFeedItemType {
  return value === "playlist" || value === "dream";
}

export const useGroupedFeed = ({
  search,
  userUUID,
  type,
  mediaType,
  showVirtualPlaylists,
}: HookParams) => {
  const { user } = useAuth();
  // Increase take size for grouped feed to reduce API calls due to deduplication
  const take = PAGINATION.TAKE * 2;

  // Don't send onlyHidden if is not needed
  const onlyHidden = type === "hidden" ? true : undefined;
  // Dreams no playlist kept (#788) only show under their own filter
  const orphans = type ? ORPHANS_BY_FILTER[type] : undefined;
  const feedItemType: FeedItemFilterType | undefined = isRequestFeedItemType(
    type,
  )
    ? type
    : undefined;

  const queryResult = usePagedInfiniteQuery<
    ApiResponse<GroupedFeedResponse>,
    Error,
    GroupedFeedData
  >({
    queryKey: [GROUPED_FEED_QUERY_KEY, search, type, userUUID, mediaType],
    queryFn: ({ pageParam }) => {
      return getGroupedFeed({
        take,
        skip: pageParam * take,
        userUUID,
        // If search is empty don't sent it
        search: search?.trim() || undefined,
        type: feedItemType,
        onlyHidden,
        mediaType,
        orphans,
      })();
    },
    enabled: Boolean(user),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    select: dedupeGroupedFeedPages,
    getNextPageParam: (lastPage, allPages) =>
      getGroupedFeedNextPageParam(lastPage, allPages, take),
  });

  const { data, hasNextPage, isFetching, isError, fetchNextPage } = queryResult;
  const needsMore = shouldAutoFetchGroupedFeed(
    data,
    showVirtualPlaylists,
    PAGINATION.TAKE,
  );

  // Keep loading while the list is too short to scroll or the last page added
  // no cards; stop on error so a failing page isn't retried in a loop
  useEffect(() => {
    if (needsMore && hasNextPage && !isFetching && !isError) {
      void fetchNextPage();
    }
  }, [needsMore, hasNextPage, isFetching, isError, fetchNextPage]);

  return queryResult;
};
