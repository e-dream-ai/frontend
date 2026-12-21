import {
  dream,
  dreamFeedItem,
  playlist,
  playlistFeedItem,
  playlistItem,
  user,
} from "./sample-data";

export const SESSION_ENDPOINT = "GET /v2/auth/authenticate";

/** The `data` part of each API response the tested pages ask for. */
export const API_RESPONSES: Partial<Record<string, object>> = {
  // Asked for on every page when signed in.
  "GET /v2/auth/dream/current": {},
  "GET /v2/auth/playlist/current": {},
  "GET /v1/playlist/default": { dreams: [] },
  "GET /v1/user/me/dislikes": { dislikes: [] },

  "GET /v1/feed/grouped": {
    feedItems: [dreamFeedItem, playlistFeedItem],
    virtualPlaylists: [],
    count: 2,
  },
  "GET /v1/feed/ranked": { feed: [playlistFeedItem], count: 1 },
  "GET /v1/models": { models: [] },
  "GET /v1/playlist": { playlists: [playlist], count: 1 },
  "GET /v1/provider-keys": { providerKey: null },
  "GET /v1/report/type": { reportTypes: [] },
  [`GET /v1/user/${user.uuid}`]: { user },
  "GET /v1/user": { users: [user], count: 1 },
  [`GET /v1/dream/${dream.uuid}`]: { dream },
  [`GET /v1/dream/${dream.uuid}/vote`]: {},
  [`GET /v1/playlist/${playlist.uuid}`]: { playlist },
  [`GET /v1/playlist/${playlist.uuid}/items`]: {
    items: [playlistItem],
    totalCount: 1,
  },
  [`GET /v1/playlist/${playlist.uuid}/keyframes`]: {
    keyframes: [],
    totalCount: 0,
  },
  [`GET /v1/playlist/${playlist.uuid}/references`]: {
    references: [],
    count: 0,
  },
  "GET /v2/editor-projects": { projects: [], count: 0 },
};
