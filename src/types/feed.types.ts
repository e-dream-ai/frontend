import type { User } from "@infinidream/shared/types/auth.types";
import type { Dream } from "@infinidream/shared/types/dream.types";
import type { Playlist } from "@infinidream/shared/types/playlist.types";

export enum FeedItemFilter {
  ALL = "all",
  PLAYLIST = "playlist",
  DREAM = "dream",
  HIDDEN = "hidden",
  USER = "user",
  CREATOR = "creator",
  ADMIN = "admin",
}

export type FeedItemType =
  | "all"
  | "dream"
  | "playlist"
  | "stills"
  | "hidden"
  | "orphans"
  | "user"
  | "creator"
  | "admin";

export type RequestFeedItemType = "playlist" | "dream";

export type FeedItemFilterType =
  | RequestFeedItemType
  | "all"
  | "hidden"
  | "orphans";

export type FeedOrphansFilter = "hide" | "only";

export type FeedItem = {
  id: number;
  user: Omit<User, "token">;
  type: Omit<FeedItemType, "all" | "user">;
  dreamItem?: Dream;
  playlistItem?: Omit<Playlist, "items">;
  created_at: string;
  updated_at: string;
  deleted_at: string;
};

export type UserFeedType =
  | "all"
  | "playlist"
  | "dream"
  | "stills"
  | "upvote"
  | "downvote"
  | "hidden";

export type VirtualPlaylist = {
  id: number;
  uuid: string;
  name: string;
  user?: User;
  displayedOwner?: User;
  dreams: Dream[];
  created_at: string;
};
