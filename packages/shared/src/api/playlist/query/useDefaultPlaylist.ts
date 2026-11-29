import useApiQuery from "../../shared/useApiQuery";
import type { Dream } from "../../../types/dream.types";

export const DEFAULT_PLAYLIST_QUERY_KEY = "getDefaultPlaylist";

type DefaultPlaylistResponse = { dreams: Dream[] };

export const useDefaultPlaylist = () => {
  return useApiQuery<DefaultPlaylistResponse>(
    [DEFAULT_PLAYLIST_QUERY_KEY],
    `/v1/playlist/default`,
  );
};
