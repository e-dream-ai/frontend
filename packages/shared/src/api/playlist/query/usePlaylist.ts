import useAuth from "../../../hooks/useAuth";
import { JSON_HEADERS } from "../../../constants/auth.constants";
import type { Playlist } from "../../../types/playlist.types";
import useApiQuery from "../../shared/useApiQuery";
import { axiosClient } from "../../../client/axios.client";
import type { ApiResponse } from "../../../types/api.types";

export const PLAYLIST_QUERY_KEY = "getPlaylist";

type PlaylistResponse = {
  playlist?: Playlist;
};

export const playlistQueryOptions = (uuid: string) => ({
  queryKey: [PLAYLIST_QUERY_KEY, uuid],
  queryFn: () =>
    axiosClient
      .get<ApiResponse<PlaylistResponse>>(`/v1/playlist/${uuid}`, {
        headers: JSON_HEADERS,
      })
      .then((res) => res.data),
});

/**
 * `enabled` defaults to true to preserve the behaviour of existing callers,
 * which always have a uuid by the time they render. Pass false to hold the
 * fetch — without it a missing uuid requests `/v1/playlist/`.
 */
export const usePlaylist = (uuid?: string, enabled = true) => {
  const { user } = useAuth();
  return useApiQuery<PlaylistResponse>(
    [PLAYLIST_QUERY_KEY, uuid],
    `/v1/playlist/${uuid ?? ""}`,
    {
      enabled: enabled && Boolean(uuid) && Boolean(user),
      refetchInterval: (data) =>
        data?.data?.playlist?.progress?.remaining ? 5000 : false,
      refetchOnWindowFocus: true,
    },
  );
};
