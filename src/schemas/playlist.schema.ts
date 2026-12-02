import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { Playlist } from "@infinidream/shared/types/playlist.types";

export type PlaylistApiResponse =
  | ApiResponse<{ playlist: Playlist }>
  | undefined;
