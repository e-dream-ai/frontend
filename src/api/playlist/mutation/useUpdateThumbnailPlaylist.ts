import { useMutation } from "@tanstack/react-query";
import {
  ContentType,
  getRequestHeaders,
} from "@infinidream/shared/constants/auth.constants";
import { FileFormValues } from "@/schemas/file.schema";
import { ApiResponse } from "@infinidream/shared/types/api.types";
import { Playlist } from "@infinidream/shared/types/playlist.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import { createImageFormData } from "@infinidream/shared/utils/image-encode/image-encode";

type MutateFunctionParams = {
  uuid?: string;
};

export const UPDATE_THUMBNAIL_PLAYLIST_MUTATION_KEY = "updateThumbnailPlaylist";

const updateThumbnailPlaylist = ({ uuid }: MutateFunctionParams) => {
  return async (params: FileFormValues) => {
    const formData = await createImageFormData(params?.file, "thumbnail");

    return axiosClient
      .put(`/v1/playlist/${uuid}/thumbnail`, formData, {
        headers: getRequestHeaders({
          contentType: ContentType.none,
        }),
      })
      .then((res) => {
        return res.data;
      });
  };
};

export const useUpdateThumbnailPlaylist = (uuid?: string) => {
  return useMutation<
    ApiResponse<{ playlist: Playlist }>,
    Error,
    FileFormValues
  >({
    mutationFn: updateThumbnailPlaylist({ uuid }),
    mutationKey: [UPDATE_THUMBNAIL_PLAYLIST_MUTATION_KEY],
  });
};
