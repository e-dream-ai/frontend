export const PLAYLIST_QUERY_KEY = "getPlaylist";
export const PLAYLISTS_QUERY_KEY = "getPlaylists";
export const PLAYLIST_ITEMS_QUERY_KEY = "getPlaylistItems";
export const PLAYLIST_KEYFRAMES_QUERY_KEY = "getPlaylistKeyframes";

export type PlaylistPageFilters = {
  search: string;
  order: "asc" | "desc";
};

const pagesKey = (
  baseKey: string,
  uuid?: string,
  filters?: PlaylistPageFilters,
) =>
  filters && (filters.search || filters.order !== "asc")
    ? [baseKey, uuid, filters]
    : [baseKey, uuid];

export const playlistKeys = {
  lists: () => [PLAYLISTS_QUERY_KEY],
  detail: (uuid?: string) => [PLAYLIST_QUERY_KEY, uuid],
  items: (uuid?: string, filters?: PlaylistPageFilters) =>
    pagesKey(PLAYLIST_ITEMS_QUERY_KEY, uuid, filters),
  keyframes: (uuid?: string, filters?: PlaylistPageFilters) =>
    pagesKey(PLAYLIST_KEYFRAMES_QUERY_KEY, uuid, filters),
};
