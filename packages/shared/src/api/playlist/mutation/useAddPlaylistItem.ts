import { useMutation, useQueryClient } from "@tanstack/react-query";
import { JSON_HEADERS } from "../../../constants/auth.constants";
import type { AddPlaylistItemFormValues } from "../../../schemas/add-playlist-item.schema";
import type { ApiResponse } from "../../../types/api.types";
import type { Playlist } from "../../../types/playlist.types";
import { axiosClient } from "../../../client/axios.client";
import { invalidatePlaylistContents } from "../playlist.cache";

export const ADD_PLAYLIST_ITEM_MUTATION_KEY = "addPlaylistItem";

type AddPlaylistItemResponse = ApiResponse<{ playlist: Playlist }>;

const addPlaylistItem = ({ playlistUUID, values }: AddPlaylistItemFormValues) =>
  axiosClient
    .put<AddPlaylistItemResponse>(
      `/v1/playlist/${playlistUUID}/add-item`,
      values,
      { headers: JSON_HEADERS },
    )
    .then((res) => res.data);

export const useAddPlaylistItem = () => {
  const queryClient = useQueryClient();

  return useMutation<AddPlaylistItemResponse, Error, AddPlaylistItemFormValues>(
    {
      mutationFn: addPlaylistItem,
      mutationKey: [ADD_PLAYLIST_ITEM_MUTATION_KEY],
      onSuccess: (response, { playlistUUID }) => {
        if (response.success) {
          void invalidatePlaylistContents(queryClient, playlistUUID);
        }
      },
    },
  );
};
