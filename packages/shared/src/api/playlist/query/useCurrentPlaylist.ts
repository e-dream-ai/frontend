import { useQuery } from "@tanstack/react-query";
import { JSON_HEADERS } from "../../../constants/auth.constants";
import type { ApiResponse } from "../../../types/api.types";
import { axiosClient } from "../../../client/axios.client";
import type { Playlist } from "../../../types/playlist.types";

export const CURRENT_PLAYLIST_QUERY_KEY = "getCurrentPlaylist";

type CurrentPlaylistResponse = ApiResponse<{ playlist: Playlist }>;

const getCurrentPlaylist = () =>
  axiosClient
    .get<CurrentPlaylistResponse>(`/v2/auth/playlist/current`, {
      headers: JSON_HEADERS,
    })
    .then((res) => res.data);

export const useCurrentPlaylist = () =>
  useQuery<CurrentPlaylistResponse, Error>(
    [CURRENT_PLAYLIST_QUERY_KEY],
    getCurrentPlaylist,
    { enabled: false },
  );

export default useCurrentPlaylist;
