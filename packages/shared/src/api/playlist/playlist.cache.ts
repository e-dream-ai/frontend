import type { QueryClient } from "@tanstack/react-query";
import { playlistKeys } from "./playlist.keys";

export const invalidatePlaylistContents = (
  queryClient: QueryClient,
  uuid?: string,
) => {
  queryClient.removeQueries({
    queryKey: playlistKeys.detail(uuid),
    type: "inactive",
  });

  return Promise.all(
    [
      playlistKeys.detail(uuid),
      playlistKeys.items(uuid),
      playlistKeys.keyframes(uuid),
    ].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
  );
};
