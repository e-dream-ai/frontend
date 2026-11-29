import { useMutation } from "@tanstack/react-query";
import { JSON_HEADERS } from "../../../constants/auth.constants";
import type { ApiResponse } from "../../../types/api.types";
import type { RunPlaylistResult } from "../../../types/playlist.types";
import { axiosClient } from "../../../client/axios.client";

export const RUN_PLAYLIST_MUTATION_KEY = "runPlaylist";

type RunPlaylistResponse = ApiResponse<{ result: RunPlaylistResult }>;

export const runPlaylistRequest = (uuid: string) =>
  axiosClient
    .post<RunPlaylistResponse>(
      `/v1/playlist/${uuid}/run`,
      {},
      {
        headers: JSON_HEADERS,
      },
    )
    .then((res) => res.data);

export const useRunPlaylist = () => {
  return useMutation<RunPlaylistResponse, Error, string>({
    mutationFn: runPlaylistRequest,
    mutationKey: [RUN_PLAYLIST_MUTATION_KEY],
  });
};
