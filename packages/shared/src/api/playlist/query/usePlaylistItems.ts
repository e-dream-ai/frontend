import { useInfiniteQuery } from "@tanstack/react-query";
import { JSON_HEADERS } from "../../../constants/auth.constants";
import type { PlaylistItem } from "../../../types/playlist.types";
import type { ApiResponse } from "../../../types/api.types";
import { axiosClient } from "../../../client/axios.client";
import useAuth from "../../../hooks/useAuth";
import { nextPageByCount } from "../../shared/pagination";
import type { PlaylistPagesParams } from "./playlist-pages";
import { fetchPlaylistPage, playlistPagesKey } from "./playlist-pages";

export const PLAYLIST_ITEMS_QUERY_KEY = "getPlaylistItems";

type PlaylistItemsData = { items: PlaylistItem[]; totalCount: number };
type PlaylistItemsPage = ApiResponse<PlaylistItemsData>;

export const fetchAllPlaylistItems = async (
  uuid: string,
): Promise<PlaylistItem[]> => {
  const res = await axiosClient.get<ApiResponse<{ items: PlaylistItem[] }>>(
    `/v1/playlist/${uuid}/playback-items`,
    { headers: JSON_HEADERS },
  );
  return res.data?.data?.items ?? [];
};

export const usePlaylistItems = ({
  uuid,
  search = "",
  order = "asc",
}: PlaylistPagesParams) => {
  const { user } = useAuth();

  return useInfiniteQuery<PlaylistItemsPage, Error>(
    playlistPagesKey(PLAYLIST_ITEMS_QUERY_KEY, uuid, search, order),
    ({ pageParam = 0, signal }) =>
      fetchPlaylistPage<PlaylistItemsData>({
        segment: "items",
        fallbackMessage: "Could not load playlist items",
        uuid: uuid!,
        page: pageParam,
        search,
        order,
        signal,
      }),
    {
      enabled: Boolean(user) && Boolean(uuid),
      getNextPageParam: nextPageByCount<PlaylistItemsPage>(
        (page) => page.data?.items?.length ?? 0,
        (page) => page.data?.totalCount ?? 0,
        { stopOnEmptyPage: true },
      ),
    },
  );
};
