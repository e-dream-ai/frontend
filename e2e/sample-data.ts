import type { FeedItem } from "@/types/feed.types";
import type { User } from "@infinidream/shared/types/auth.types";
import type { Dream } from "@infinidream/shared/types/dream.types";
import { DreamStatusType } from "@infinidream/shared/types/dream.types";
import type {
  Playlist,
  PlaylistItem,
} from "@infinidream/shared/types/playlist.types";
import { MEDIA_URL } from "./urls";

// Made-up data in the shape the API returns. The types keep it in step with
// what the app expects, not with what the backend really sends.

const CREATED_AT = "2026-01-15T12:00:00.000Z";
const TIMESTAMPS = { created_at: CREATED_AT, updated_at: CREATED_AT };

export const user: User = {
  id: 1,
  uuid: "11111111-1111-4111-8111-111111111111",
  email: "smoke-test@example.com",
  name: "Smoke Tester",
  role: { id: 2, name: "creator-group" },
  nsfw: false,
  quota: 1_000_000_000,
  ...TIMESTAMPS,
};

export const DREAM_PROMPT = "a smoke test drifting through the clouds";

export const dream: Dream = {
  id: 10,
  uuid: "22222222-2222-4222-8222-222222222222",
  name: "Sample dream",
  description: "A dream that only exists in the smoke test",
  activityLevel: 1,
  featureRank: 0,
  thumbnail: `${MEDIA_URL}/dream.png`,
  video: `${MEDIA_URL}/dream.mp4`,
  original_video: `${MEDIA_URL}/dream-original.mp4`,
  processedVideoSize: 1_000_000,
  processedVideoFrames: 300,
  processedVideoFPS: 30,
  processedMediaWidth: 1280,
  processedMediaHeight: 720,
  status: DreamStatusType.PROCESSED,
  // The prompt editor only renders when a dream has a prompt.
  prompt: {
    infinidream_algorithm: "wan-t2v",
    prompt: DREAM_PROMPT,
  },
  filmstrip: [{ frameNumber: 1, url: `${MEDIA_URL}/frame-1.png` }],
  upvotes: 3,
  downvotes: 0,
  playlistItems: [],
  reports: [],
  user,
  displayedOwner: user,
  ...TIMESTAMPS,
};

export const playlist: Playlist = {
  id: 20,
  uuid: "33333333-3333-4333-8333-333333333333",
  name: "Sample playlist",
  description: "A playlist that only exists in the smoke test",
  thumbnail: `${MEDIA_URL}/playlist.png`,
  featureRank: 0,
  itemCount: 1,
  totalDreamCount: 1,
  totalDurationSeconds: 10,
  totalDurationFormatted: "10s",
  user,
  displayedOwner: user,
  ...TIMESTAMPS,
};

export const playlistItem: PlaylistItem = {
  id: 30,
  type: "dream",
  order: 0,
  dreamItem: dream,
  ...TIMESTAMPS,
};

export const dreamFeedItem: FeedItem = {
  id: 40,
  type: "dream",
  user,
  dreamItem: dream,
  deleted_at: "",
  ...TIMESTAMPS,
};

export const playlistFeedItem: FeedItem = {
  id: 41,
  type: "playlist",
  user,
  playlistItem: playlist,
  deleted_at: "",
  ...TIMESTAMPS,
};
