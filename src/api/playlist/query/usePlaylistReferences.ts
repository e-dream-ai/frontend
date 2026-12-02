import { useQuery } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import useAuth from "@infinidream/shared/hooks/useAuth";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import type { PlaylistItem } from "@infinidream/shared/types/playlist.types";

export const PLAYLIST_REFERENCES_QUERY_KEY = "getPlaylistReferences";

type QueryFunctionParams = {
  uuid?: string;
};

const getPlaylistReferences = ({ uuid }: QueryFunctionParams) => {
  return async () =>
    axiosClient
      .get(`/v1/playlist/${uuid}/references`, {
        headers: JSON_HEADERS,
      })
      .then((res) => res.data);
};

export const usePlaylistReferences = (uuid?: string) => {
  const { user } = useAuth();
  return useQuery<
    ApiResponse<{ references: PlaylistItem[]; count: number }>,
    Error
  >({
    queryKey: [PLAYLIST_REFERENCES_QUERY_KEY, uuid],
    queryFn: getPlaylistReferences({ uuid }),
    enabled: Boolean(user) && Boolean(uuid),
  });
};
