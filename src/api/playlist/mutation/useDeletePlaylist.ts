import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ContentType,
  getRequestHeaders,
} from "@infinidream/shared/constants/auth.constants";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { Playlist } from "@infinidream/shared/types/playlist.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import { editorProjectKeys } from "@infinidream/shared/api/editor-project/editor-project.keys";
import { playlistKeys } from "@infinidream/shared/api/playlist/playlist.keys";

export const DELETE_PLAYLIST_MUTATION_KEY = "deletePlaylist";

const deletePlaylist = () => {
  return async (uuid: string) => {
    return axiosClient
      .delete(`/v1/playlist/${uuid}`, {
        headers: getRequestHeaders({
          contentType: ContentType.none,
        }),
      })
      .then((res) => {
        return res.data;
      });
  };
};

export const useDeletePlaylist = () => {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<{ playlist: Playlist }>, Error, string>({
    mutationFn: deletePlaylist(),
    mutationKey: [DELETE_PLAYLIST_MUTATION_KEY],
    onSuccess: (_data, uuid) => {
      queryClient.removeQueries({ queryKey: playlistKeys.detail(uuid) });
      void queryClient.invalidateQueries({ queryKey: playlistKeys.lists() });
      void queryClient.invalidateQueries({
        queryKey: editorProjectKeys.all,
      });
    },
  });
};
