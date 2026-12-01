import type { Dream } from "./dream.types";
import type { Invite } from "./invite.types";
import type { Playlist } from "./playlist.types";
import type { RoleType } from "./role.types";

export type User = {
  id: number;
  uuid: string;
  email: string;
  name?: string;
  description?: string;
  avatar?: string;
  cognitoId?: string;
  role?: Role;
  currentDream?: Dream;
  currentPlaylist?: Playlist;
  nsfw?: boolean;
  enableMarketingEmails?: boolean;
  enableCreatingProprietaryDreams?: boolean;
  signupInvite?: Invite;
  quota?: number;
  providerCreditsUsd?: string;
  dailyQuotaUsd?: string | null;
  creditsResetAt?: string;
  created_at?: string;
  updated_at?: string;
  last_login_at?: string;
  last_client_ping_at?: string;
};

export type ApiKey = {
  apikey: string;
  created_at?: string;
  updated_at?: string;
};

export type Role = {
  id: number;
  name: RoleType;
};
