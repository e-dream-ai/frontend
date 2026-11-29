import { useQuery } from "@tanstack/react-query";
import { JSON_HEADERS } from "../../../constants/auth.constants";
import { PAGINATION } from "../../../constants/pagination.constants";
import useAuth from "../../../hooks/useAuth";
import type { ApiResponse } from "../../../types/api.types";
import type { Playlist } from "../../../types/playlist.types";
import { axiosClient } from "../../../client/axios.client";

import { PLAYLISTS_QUERY_KEY } from "../playlist.keys";

type QueryFunctionParams = {
  take: number;
  skip: number;
  userUUID?: string;
  search?: string;
};

type PlaylistsResponse = ApiResponse<{ playlists: Playlist[]; count: number }>;

const getPlaylists = (params: QueryFunctionParams) =>
  axiosClient
    .get<PlaylistsResponse>(`/v1/playlist`, { params, headers: JSON_HEADERS })
    .then((res) => res.data);

type PlaylistHookScope = "user-only" | "all-on-search";

type HookParams = {
  page?: number;
  search?: string;
  scope?: PlaylistHookScope;
};

export const usePlaylists = ({
  page = 0,
  search,
  scope = "user-only",
}: HookParams) => {
  const take = PAGINATION.TAKE;
  const skip = page * take;
  const { user } = useAuth();

  // Determine if we should include userUUID based on the option
  let userUUID: string | undefined;
  if (scope === "user-only") {
    userUUID = user?.uuid;
  } else if (scope === "all-on-search" && !search) {
    userUUID = user?.uuid;
  }

  return useQuery<PlaylistsResponse, Error>({
    queryKey: [PLAYLISTS_QUERY_KEY, userUUID, page, search, take],
    queryFn: () => getPlaylists({ take, skip, userUUID, search }),
    enabled: Boolean(user),
  });
};
