import { useMutation, useQueryClient } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import type { DeletePlaylistKeyframeFormValues } from "@/schemas/delete-playlist-keyframe.schema";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import { invalidatePlaylistContents } from "@infinidream/shared/api/playlist/playlist.cache";

export const DELETE_PLAYLIST_KEYFRAME_MUTATION_KEY = "deletePlaylistKeyframe";

const deletePlaylistKeyframe = () => {
  return async (values: DeletePlaylistKeyframeFormValues) => {
    const { playlistUUID, playlistKeyframeId } = values;
    return axiosClient
      .delete(`/v1/playlist/${playlistUUID}/keyframe/${playlistKeyframeId}`, {
        headers: JSON_HEADERS,
      })
      .then((res) => {
        return res.data;
      });
  };
};

export const useDeletePlaylistKeyframe = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<unknown>,
    Error,
    DeletePlaylistKeyframeFormValues
  >({
    mutationFn: deletePlaylistKeyframe(),
    mutationKey: [DELETE_PLAYLIST_KEYFRAME_MUTATION_KEY],
    onSuccess: (response, { playlistUUID }) => {
      if (response.success) {
        void invalidatePlaylistContents(queryClient, playlistUUID);
      }
    },
  });
};
