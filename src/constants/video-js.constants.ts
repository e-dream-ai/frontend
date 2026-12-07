export const PRELOAD_OPTION = "auto";

export const VIDEOJS_EVENTS = {
  LOADSTART: "loadstart",
  LOADEDMETADATA: "loadedmetadata",
  ERROR: "error",
  ENDED: "ended",
  TIMEUPDATE: "timeupdate",
} as const;

export type VideoJSEvent = (typeof VIDEOJS_EVENTS)[keyof typeof VIDEOJS_EVENTS];

export const PLAYER_POOL_SIZE = 6;

export const PLAYBACK_TIME_SYNC_MS = 250;

export const SHORT_CROSSFADE_DURATION = 1;
export const LONG_CROSSFADE_DURATION = 5;
