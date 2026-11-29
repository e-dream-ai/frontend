import { useMutation } from "@tanstack/react-query";
import { JSON_HEADERS } from "../../../constants/auth.constants";
import type { DeletePlaylistItemFormValues } from "../../../schemas/delete-playlist-item.schema";
import type { ApiResponse } from "../../../types/api.types";
import { axiosClient } from "../../../client/axios.client";

export const DELETE_PLAYLIST_ITEM_MUTATION_KEY = "deletePlaylistItem";

type DeletePlaylistItemResponse = ApiResponse<unknown>;

const deletePlaylistItem = ({
  playlistUUID,
  itemId,
}: DeletePlaylistItemFormValues) =>
  axiosClient
    .delete<DeletePlaylistItemResponse>(
      `/v1/playlist/${playlistUUID}/remove-item/${itemId}`,
      { headers: JSON_HEADERS },
    )
    .then((res) => res.data);

export const useDeletePlaylistItem = () =>
  useMutation<DeletePlaylistItemResponse, Error, DeletePlaylistItemFormValues>({
    mutationFn: deletePlaylistItem,
    mutationKey: [DELETE_PLAYLIST_ITEM_MUTATION_KEY],
  });
