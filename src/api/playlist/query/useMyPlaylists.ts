import { useQuery } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import { PAGINATION } from "@infinidream/shared/constants/pagination.constants";
import useAuth from "@infinidream/shared/hooks/useAuth";
import { ApiResponse } from "@infinidream/shared/types/api.types";
import { Playlist } from "@infinidream/shared/types/playlist.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";

export const MY_PLAYLISTS_QUERY_KEY = "getMyPlaylists";

type QueryFunctionParams = {
  take: number;
  skip: number;
};

const getPlaylists = ({ take, skip }: QueryFunctionParams) => {
  return async () =>
    axiosClient
      .get(`/v1/playlist/my-playlists`, {
        params: {
          take,
          skip,
        },
        headers: JSON_HEADERS,
      })
      .then((res) => res.data);
};

type HookParams = {
  page?: number;
};

export const useMyPlaylists = ({ page = 0 }: HookParams) => {
  const take = PAGINATION.TAKE;
  const skip = page * take;
  const { user } = useAuth();
  return useQuery<ApiResponse<{ playlists: Playlist[]; count: number }>, Error>(
    [MY_PLAYLISTS_QUERY_KEY, page],
    getPlaylists({ take, skip }),
    {
      enabled: Boolean(user),
    },
  );
};
