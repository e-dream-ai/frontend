import { useMutation } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";

export const CANCEL_PLAYLIST_MUTATION_KEY = "cancelPlaylist";

const cancelPlaylist = () => {
  return async (uuid: string) => {
    return axiosClient
      .post(
        `/v1/playlist/${uuid}/cancel`,
        {},
        {
          headers: JSON_HEADERS,
        },
      )
      .then((res) => {
        return res.data;
      });
  };
};

export const useCancelPlaylist = () => {
  return useMutation<
    ApiResponse<{ result: { cancelled: number } }>,
    Error,
    string
  >({
    mutationFn: cancelPlaylist(),
    mutationKey: [CANCEL_PLAYLIST_MUTATION_KEY],
  });
};
