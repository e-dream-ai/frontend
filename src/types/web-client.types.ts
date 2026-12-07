import type { Dream } from "@infinidream/shared/types/dream.types";

export type SpeedLevels = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type SpeedControls = Record<`set_speed_${SpeedLevels}`, () => void>;

export type PlaylistNavigation = {
  next: Dream | null;
  previous: Dream | null;
  isNextConcatenated: boolean;
  allDreamsPlayed: boolean;
};

export type HistoryItem = {
  dream: Dream;
  wasConcatenated: boolean;
};

export enum PlaylistDirection {
  NEXT = "next",
  PREVIOUS = "previous",
}
