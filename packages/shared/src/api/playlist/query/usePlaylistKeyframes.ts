import { useInfiniteQuery } from "@tanstack/react-query";
import type { PlaylistKeyframe } from "../../../types/playlist.types";
import type { ApiResponse } from "../../../types/api.types";
import useAuth from "../../../hooks/useAuth";
import { nextPageByCount } from "../../shared/pagination";
import type { PlaylistPagesParams } from "./playlist-pages";
import { fetchPlaylistPage, playlistPagesKey } from "./playlist-pages";

export const PLAYLIST_KEYFRAMES_QUERY_KEY = "getPlaylistKeyframes";

type PlaylistKeyframesData = {
  keyframes: PlaylistKeyframe[];
  totalCount: number;
};
type PlaylistKeyframesPage = ApiResponse<PlaylistKeyframesData>;

export const usePlaylistKeyframes = ({
  uuid,
  search = "",
  order = "asc",
}: PlaylistPagesParams) => {
  const { user } = useAuth();

  return useInfiniteQuery<PlaylistKeyframesPage, Error>(
    playlistPagesKey(PLAYLIST_KEYFRAMES_QUERY_KEY, uuid, search, order),
    ({ pageParam = 0, signal }) =>
      fetchPlaylistPage<PlaylistKeyframesData>({
        segment: "keyframes",
        fallbackMessage: "Could not load playlist keyframes",
        uuid: uuid!,
        page: pageParam,
        search,
        order,
        signal,
      }),
    {
      enabled: Boolean(user) && Boolean(uuid),
      getNextPageParam: nextPageByCount<PlaylistKeyframesPage>(
        (page) => page.data?.keyframes?.length ?? 0,
        (page) => page.data?.totalCount ?? 0,
        { stopOnEmptyPage: true },
      ),
    },
  );
};
