import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ContentType,
  getRequestHeaders,
} from "../../../constants/auth.constants";
import type { CreatePlaylistRequestValues } from "../../../schemas/create-playlist.schema";
import type { ApiResponse } from "../../../types/api.types";
import type { Playlist } from "../../../types/playlist.types";
import { axiosClient } from "../../../client/axios.client";
import { playlistKeys } from "../playlist.keys";

export const CREATE_PLAYLIST_MUTATION_KEY = "createPlaylist";

type CreatePlaylistResponse = ApiResponse<{ playlist: Playlist }>;

export const createPlaylistRequest = (params: CreatePlaylistRequestValues) =>
  axiosClient
    .post<CreatePlaylistResponse>(`/v1/playlist`, params, {
      headers: getRequestHeaders({
        contentType: ContentType.none,
      }),
    })
    .then((res) => res.data);

export const useCreatePlaylist = () => {
  const queryClient = useQueryClient();

  return useMutation<
    CreatePlaylistResponse,
    Error,
    CreatePlaylistRequestValues
  >({
    mutationFn: createPlaylistRequest,
    mutationKey: [CREATE_PLAYLIST_MUTATION_KEY],
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: playlistKeys.lists() });
    },
  });
};
