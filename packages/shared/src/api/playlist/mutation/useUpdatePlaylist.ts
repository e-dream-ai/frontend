import { useMutation, useQueryClient } from "@tanstack/react-query";
import { JSON_HEADERS } from "../../../constants/auth.constants";
import type { UpdatePlaylistRequestValues } from "../../../schemas/update-playlist.schema";
import type { ApiResponse } from "../../../types/api.types";
import type { Playlist } from "../../../types/playlist.types";
import { axiosClient } from "../../../client/axios.client";
import { editorProjectKeys } from "../../editor-project/editor-project.keys";
import { playlistKeys } from "../playlist.keys";

export const UPDATE_PLAYLIST_MUTATION_KEY = "updatePlaylist";

type UpdatePlaylistResponse = ApiResponse<{ playlist: Playlist }>;

const updatePlaylist = ({ uuid, values }: UpdatePlaylistRequestValues) =>
  axiosClient
    .put<UpdatePlaylistResponse>(`/v1/playlist/${uuid}`, values, {
      headers: JSON_HEADERS,
    })
    .then((res) => res.data);

export const useUpdatePlaylist = () => {
  const queryClient = useQueryClient();

  return useMutation<
    UpdatePlaylistResponse,
    Error,
    UpdatePlaylistRequestValues
  >({
    mutationFn: updatePlaylist,
    mutationKey: [UPDATE_PLAYLIST_MUTATION_KEY],
    onSuccess: (_data, { uuid }) => {
      void queryClient.invalidateQueries({
        queryKey: playlistKeys.detail(uuid),
      });
      void queryClient.invalidateQueries({ queryKey: playlistKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: editorProjectKeys.all });
    },
  });
};
