import { useMemo } from "react";
import {
  nextPageByCount,
  usePagedInfiniteQuery,
} from "@infinidream/shared/api/shared/pagination";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import useAuth from "@infinidream/shared/hooks/useAuth";
import { ApiResponse } from "@infinidream/shared/types/api.types";
import { Dream, DreamMediaType } from "@infinidream/shared/types/dream.types";
import { PlaylistItem } from "@infinidream/shared/types/playlist.types";

export const PLAYLIST_IMAGE_DREAMS_QUERY_KEY = "studioPlaylistImageDreams";

const TAKE = 100;

const isImageDream = (dream?: Dream): dream is Dream =>
  !!dream?.thumbnail &&
  (!dream.mediaType || dream.mediaType === DreamMediaType.IMAGE);

const fetchPage = (uuid: string, skip: number, signal?: AbortSignal) =>
  axiosClient
    .get<ApiResponse<{ items: PlaylistItem[]; totalCount: number }>>(
      `/v1/playlist/${uuid}/items`,
      {
        params: { take: TAKE, skip },
        headers: JSON_HEADERS,
        signal,
      },
    )
    .then((res) => res.data);

export const usePlaylistImageDreams = (playlistUuid: string) => {
  const { user } = useAuth();

  const {
    data,
    isLoading,
    isError,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = usePagedInfiniteQuery<
    ApiResponse<{ items: PlaylistItem[]; totalCount: number }>,
    Error
  >({
    queryKey: [PLAYLIST_IMAGE_DREAMS_QUERY_KEY, playlistUuid],
    queryFn: ({ pageParam, signal }) =>
      fetchPage(playlistUuid, pageParam * TAKE, signal),
    enabled: Boolean(user) && Boolean(playlistUuid),
    staleTime: 30_000,
    getNextPageParam: nextPageByCount<
      ApiResponse<{ items: PlaylistItem[]; totalCount: number }>
    >(
      (page) => page.data?.items?.length ?? 0,
      (page) => page.data?.totalCount ?? 0,
    ),
  });

  const dreams = useMemo(
    () =>
      data?.pages
        .flatMap((page) => page.data?.items ?? [])
        .map((item) => item.dreamItem)
        .filter(isImageDream) ?? [],
    [data],
  );

  return {
    dreams,
    isLoading,
    isError,
    hasMore: hasNextPage ?? false,
    fetchNextPage,
    isFetchingNextPage,
  };
};
