import type { Dream } from "@infinidream/shared/types/dream.types";
import type { Playlist } from "@infinidream/shared/types/playlist.types";
import type { HistoryItem, PlaylistNavigation } from "@/types/web-client.types";
import { PlaylistDirection } from "@/types/web-client.types";
import { getPlaylistNavigation } from "@/utils/web-client.util";

export type PlaybackMode = "normal" | "repeat" | "shuffle";

export type QueueStep = {
  dream: Dream;
  direction: PlaylistDirection;
  isRepeat: boolean;
  isShuffle: boolean;
  isConcatenated: boolean;
};

export class PlayQueue {
  playingDream?: Dream;
  playlist?: Playlist;
  navigation?: PlaylistNavigation;

  private history: HistoryItem[] = [];
  private historyPosition = 0;
  private dislikedUuids: string[] = [];
  private defaultDreams: Dream[] = [];

  setDefaultDreams(dreams: Dream[]) {
    this.defaultDreams = dreams;
  }

  setDislikes(uuids: string[]) {
    this.dislikedUuids = [...uuids];
    this.history = this.history.filter(
      (item) => !uuids.includes(item.dream.uuid),
    );
  }

  isDisliked(uuid: string) {
    return this.dislikedUuids.includes(uuid);
  }

  resetHistory() {
    this.history = [];
    this.historyPosition = 0;
  }

  refreshNavigation() {
    const navigation = getPlaylistNavigation({
      playingDream: this.playingDream,
      playingPlaylistDreams: this.getPlayableDreams(),
      history: this.history,
      historyPosition: this.historyPosition,
    });

    this.navigation = navigation;
    if (navigation.allDreamsPlayed) this.resetHistory();

    return navigation;
  }

  enter(dream: Dream) {
    const wasAdded = this.addToHistory(dream, false);

    this.historyPosition = Math.max(
      wasAdded
        ? this.history.length - 1
        : this.history.findIndex((item) => item.dream.uuid === dream.uuid),
      0,
    );

    return this.refreshNavigation();
  }

  pick(direction: PlaylistDirection, mode: PlaybackMode): QueueStep | null {
    const isNext = direction === PlaylistDirection.NEXT;
    const isRepeat = mode === "repeat" && isNext;
    const isShuffle = mode === "shuffle" && isNext;
    const dream = isRepeat
      ? this.playingDream
      : isShuffle
        ? this.pickRandom()
        : this.navigation?.[direction];

    if (!dream) return null;

    return {
      dream,
      direction,
      isRepeat,
      isShuffle,
      isConcatenated:
        !isRepeat && !isShuffle && Boolean(this.navigation?.isNextConcatenated),
    };
  }

  advance({ dream, direction, isShuffle, isConcatenated }: QueueStep) {
    if (direction === PlaylistDirection.NEXT && this.history.length) {
      this.historyPosition += 1;
    } else if (direction === PlaylistDirection.PREVIOUS) {
      this.historyPosition = Math.max(this.historyPosition - 1, 0);
    }

    this.addToHistory(dream, isShuffle ? false : isConcatenated);

    return this.refreshNavigation();
  }

  dislike(uuid: string) {
    const historyIndex = this.history.findIndex(
      (item) => item.dream.uuid === uuid,
    );

    if (!this.isDisliked(uuid)) this.dislikedUuids.push(uuid);
    if (historyIndex === -1) return undefined;

    this.history.splice(historyIndex, 1);
    this.historyPosition = Math.max(this.historyPosition - 1, 0);

    return this.refreshNavigation();
  }

  private getPlayableDreams() {
    const dreams = this.playlist
      ? (this.playlist.items ?? []).flatMap((item) => item.dreamItem ?? [])
      : this.defaultDreams;

    return dreams.filter((dream) => !this.isDisliked(dream.uuid));
  }

  private pickRandom() {
    const dreams = this.getPlayableDreams();
    return dreams[Math.floor(Math.random() * dreams.length)];
  }

  private addToHistory(dream: Dream, wasConcatenated: boolean) {
    if (this.history.some((item) => item.dream.uuid === dream.uuid)) {
      return false;
    }
    this.history.push({ dream, wasConcatenated });
    return true;
  }
}
