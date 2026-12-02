import { useMutation, useQueryClient } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import type { AddPlaylistKeyframeFormValues } from "@/schemas/add-playlist-keyframe.schema";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { Playlist } from "@infinidream/shared/types/playlist.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import { invalidatePlaylistContents } from "@infinidream/shared/api/playlist/playlist.cache";

export const ADD_PLAYLIST_KEYFRAME_MUTATION_KEY = "addPlaylistKeyframe";

const addPlaylistKeyframe = () => {
  return async (data: AddPlaylistKeyframeFormValues) => {
    const { uuid, values } = data;
    return axiosClient
      .post(`/v1/playlist/${uuid}/keyframe`, values, {
        headers: JSON_HEADERS,
      })
      .then((res) => {
        return res.data;
      });
  };
};

export const useAddPlaylistKeyframe = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<{ playlist: Playlist }>,
    Error,
    AddPlaylistKeyframeFormValues
  >({
    mutationFn: addPlaylistKeyframe(),
    mutationKey: [ADD_PLAYLIST_KEYFRAME_MUTATION_KEY],
    onSuccess: (response, { uuid }) => {
      if (response.success) void invalidatePlaylistContents(queryClient, uuid);
    },
  });
};
