import { useMutation } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import { DeletePlaylistKeyframeFormValues } from "@/schemas/delete-playlist-keyframe.schema";
import { ApiResponse } from "@infinidream/shared/types/api.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";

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
  return useMutation<
    ApiResponse<unknown>,
    Error,
    DeletePlaylistKeyframeFormValues
  >({
    mutationFn: deletePlaylistKeyframe(),
    mutationKey: [DELETE_PLAYLIST_KEYFRAME_MUTATION_KEY],
  });
};
