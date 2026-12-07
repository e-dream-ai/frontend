import type React from "react";
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { Dream } from "@infinidream/shared/types/dream.types";
import { useVideoJs } from "@/hooks/useVideoJS";
import type {
  RemoteControlEventData,
  RemoteEvent,
} from "@infinidream/shared/types/remote-control.types";
import {
  calculatePlaybackRateFromSpeed,
  tapsToBrightness,
} from "@/utils/web-client.util";
import type { PlaybackMode } from "@/utils/play-queue";
import { PlayQueue } from "@/utils/play-queue";
import useSocket from "@infinidream/shared/hooks/useSocket";
import {
  NEW_REMOTE_CONTROL_EVENT,
  REMOTE_CONTROLS,
} from "@infinidream/shared/constants/remote-control.constants";
import { WEB_CLIENT_STATUS_EVENT } from "@infinidream/shared/constants/remote-control.constants";
import { CREDIT_OVERLAY_ID } from "@/constants/web-client.constants";
import type {
  PlaylistNavigation,
  SpeedControls,
  SpeedLevels,
} from "@/types/web-client.types";
import { PlaylistDirection } from "@/types/web-client.types";
import {
  LONG_CROSSFADE_DURATION,
  VIDEOJS_EVENTS,
} from "@/constants/video-js.constants";
import { ROUTES } from "@infinidream/shared/constants/routes.constants";
import useSocketEventListener from "@infinidream/shared/hooks/useSocketEventListener";
import { fetchDream } from "@infinidream/shared/api/dream/query/useDream";
import { fetchAllPlaylistItems } from "@infinidream/shared/api/playlist/query/usePlaylistItems";
import { joinPaths } from "@infinidream/shared/utils/router.util";
import { setCurrentUserDreamOptimistically } from "@infinidream/shared/api/dream/utils/dream-utils";
import { useUserDislikes } from "@infinidream/shared/api/user/query/useUserDislikes";
import { useDefaultPlaylist } from "@infinidream/shared/api/playlist/query/useDefaultPlaylist";
import { useCurrentDream } from "@infinidream/shared/api/dream/query/useCurrentDream";
import { useCurrentPlaylist } from "@infinidream/shared/api/playlist/query/useCurrentPlaylist";

type WebClientContextType = {
  isWebClientActive: boolean;
  speedLevel: number;
  isCreditOverlayVisible: boolean;
  isRepeatMode: boolean;
  isShuffleMode: boolean;
  startWebPlayer: () => void;
  stopWebPlayer: () => void;
};

const SEEK_STEP_SECONDS = 10;

type NextHandlerProps = {
  longTransition?: boolean;
};

/**
 *  Web Client Context serves as a high-level controller for dream and playlist management, building upon the VideoJS Context to provide advanced playlist handling and controls.
 *  It manages user interactions, playlist navigation, dream transitions, video overlays, remote control events, speed, brightnes, etc.
 */
export const WebClientContext = createContext<WebClientContextType>(
  {} as WebClientContextType,
);

export const WebClientProvider: React.FC<{
  children?: React.ReactNode;
}> = ({ children }) => {
  // socket
  const { emit, socket } = useSocket();
  const { currentDream, refreshCurrentDream } = useCurrentDream();
  const { currentPlaylist, refreshCurrentPlaylist } = useCurrentPlaylist();

  // videojs
  const {
    isReady,
    activePlayer,
    addEventListener,
    setBrightness: setPlayerBrightness,
    setPlaybackRate: setPlayerPlaybackRate,
    playVideo,
    preloadVideo,
    resume,
    togglePaused,
    seekBy,
    getRemainingTime,
    toggleFullscreen,
    showOverlay,
    hideOverlay,
  } = useVideoJs();

  // Played dreams to control dreams concatenation -> https://github.com/e-dream-ai/client/issues/89
  const [queue] = useState(() => new PlayQueue());
  // Show credits overlay ref
  const showCreditOverlayRef = useRef(false);
  const [isCreditOverlayVisible, setIsCreditOverlayVisible] =
    useState<boolean>(false);
  // Used to prevent multiple calls to handlers.next() on automatic video change
  const transitioningRef = useRef(false);
  // Tracks a user-initiated request to start playback
  const startRequestedRef = useRef(false);

  /**
   * indicates if the web player is currently active
   */
  const [isWebClientActive, setIsWebClientActive] = useState<boolean>(false);

  // player states
  const [brightness, setBrightness] = useState<number>(40);
  const [speedLevel, setSpeedLevel] = useState<number>(9);
  const lastNonZeroSpeedRef = useRef<number>(8);
  const [playbackMode, setPlaybackMode] = useState<PlaybackMode>("normal");
  const isRepeatMode = playbackMode === "repeat";
  const isShuffleMode = playbackMode === "shuffle";
  const toggleRepeatMode = useCallback(() => {
    setPlaybackMode((mode) => (mode === "repeat" ? "normal" : "repeat"));
  }, []);
  const toggleShuffleMode = useCallback(() => {
    setPlaybackMode((mode) => (mode === "shuffle" ? "normal" : "shuffle"));
  }, []);

  // API data hooks
  const { data: defaultPlaylistData } = useDefaultPlaylist();
  const { data: dislikesData } = useUserDislikes();

  const defaultPlaylistDreams = useMemo(
    () => defaultPlaylistData?.data?.dreams ?? [],
    [defaultPlaylistData],
  );
  const dislikedDreams = useMemo(
    () => dislikesData?.data?.dislikes ?? [],
    [dislikesData],
  );

  const startWebPlayer = useCallback(() => {
    startRequestedRef.current = true;
    setIsWebClientActive(true);
  }, []);

  const stopWebPlayer = useCallback(() => {
    startRequestedRef.current = false;
    setIsWebClientActive(false);
  }, []);

  const updateCreditOverlay = useCallback(() => {
    // Hide overlay if is showing one already
    void hideOverlay(CREDIT_OVERLAY_ID);

    // Early return if no current dream is playing
    if (!queue.playingDream) {
      return;
    }

    // Destructure playing dream and playlist values
    const { name = "", uuid = "", displayedOwner, user } = queue.playingDream;

    const { name: playlistName = "", uuid: playlistUuid = "" } =
      queue.playlist || {};

    // Display values
    const dreamName = name || uuid;
    const artist = displayedOwner?.name || user?.name || "Unknown Artist";
    const playlist = playlistName || playlistUuid || "Default Playlist";

    // Update overlay with new content
    void showOverlay({
      id: CREDIT_OVERLAY_ID,
      lines: [
        ...(dreamName ? [`title: ${dreamName}`] : []),
        `artist: ${artist}`,
        `playlist: ${playlist}`,
      ],
    });
  }, [queue, showOverlay, hideOverlay]);

  const toggleCreditOverlay = useCallback(() => {
    if (showCreditOverlayRef.current) {
      void hideOverlay(CREDIT_OVERLAY_ID);
      showCreditOverlayRef.current = false;
      setIsCreditOverlayVisible(false);
    } else {
      updateCreditOverlay();
      showCreditOverlayRef.current = true;
      setIsCreditOverlayVisible(true);
    }
  }, [updateCreditOverlay, hideOverlay]);

  /**
   * Preloads navigation videos.
   */
  const preloadNavigationVideos = useCallback(
    (navigation: PlaylistNavigation) => {
      if (navigation.previous?.video) {
        void preloadVideo(navigation.previous.video);
      }
      if (navigation.next?.video) {
        void preloadVideo(navigation.next.video);
      }
    },
    [preloadVideo],
  );

  // plays dream and updates state
  const playDream = useCallback(
    async (
      dreamToPlay?: Dream | null,
      options: { skipCrossfade: boolean; longTransition: boolean } = {
        skipCrossfade: false,
        longTransition: false,
      },
    ) => {
      if (!dreamToPlay?.video) return false;
      // playing log

      queue.playingDream = dreamToPlay;
      const played = await playVideo(dreamToPlay.video, options);

      // if video was not played return false
      // played log

      if (!played) {
        return false;
      }

      emit(NEW_REMOTE_CONTROL_EVENT, {
        event: "playing",
        uuid: dreamToPlay.uuid,
        isWebClientEvent: true,
      });

      setCurrentUserDreamOptimistically(dreamToPlay);

      return true;
    },
    [queue, emit, playVideo],
  );

  // used to play dreams that are not handled by navigation events (next/prev)
  const playDreamWithHistory = useCallback(
    async (dream?: Dream) => {
      if (!dream) return;
      await playDream(dream);
      preloadNavigationVideos(queue.enter(dream));
    },
    [queue, playDream, preloadNavigationVideos],
  );

  const handlePlaylistControl = useCallback(
    async (direction: PlaylistDirection, longTransition: boolean = false) => {
      if (transitioningRef.current) return false;

      const step = queue.pick(direction, playbackMode);
      if (!step) {
        return false;
      }

      transitioningRef.current = true;

      const played = await playDream(step.dream, {
        skipCrossfade: step.isConcatenated,
        longTransition: longTransition,
      });

      if (played && !step.isRepeat) {
        preloadNavigationVideos(queue.advance(step));
      }

      transitioningRef.current = false;

      return played;
    },
    [queue, playbackMode, playDream, preloadNavigationVideos],
  );

  const setSpeed = useCallback(
    (speed: number) => {
      setPlayerPlaybackRate(
        calculatePlaybackRateFromSpeed(
          speed,
          queue.playingDream?.activityLevel,
        ),
      );
      setSpeedLevel(speed);
      if (speed > 0) {
        lastNonZeroSpeedRef.current = speed;
        resume();
      }
    },
    [queue, setPlayerPlaybackRate, resume],
  );

  const speedControls = useMemo(
    () =>
      Object.fromEntries(
        Array.from({ length: 9 }, (_, i) => [
          `set_speed_${i + 1}`,
          () => setSpeed((i + 1) as SpeedLevels),
        ]),
      ) as SpeedControls,
    [setSpeed],
  );

  const handlers: Record<
    RemoteEvent,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (options?: any) => void | Promise<boolean> | Promise<void>
  > = useMemo(
    () => ({
      playback_slower: () => {
        setSpeed(Math.max(0, speedLevel - 1));
      },
      playback_faster: () => {
        setSpeed(Math.min(9, speedLevel + 1));
      },
      brighter: () => {
        const newBrightness = brightness + 1;
        setPlayerBrightness(tapsToBrightness(newBrightness));
        setBrightness(newBrightness);
      },
      darker: () => {
        const newBrightness = brightness - 1;
        setPlayerBrightness(tapsToBrightness(newBrightness));
        setBrightness(newBrightness);
      },
      pause: () => {
        setSpeedLevel(togglePaused() ? 0 : lastNonZeroSpeedRef.current);
      },
      playing: () => {},
      play_dream: () => {},
      play_playlist: () => {},
      like: () => {},
      dislike: () => {},
      like_current_dream: () => {},
      dislike_current_dream: async () => {
        // Getting disliked dream uuid before playing next
        const dislikedDreamUUID = queue.playingDream?.uuid;
        if (!dislikedDreamUUID) {
          return;
        }

        // Play next dream
        const played = await handlePlaylistControl(PlaylistDirection.NEXT);
        if (!played) {
          return;
        }

        // Add it to disliked dreams locally and remove it from history
        const navigation = queue.dislike(dislikedDreamUUID);
        if (navigation) preloadNavigationVideos(navigation);
      },
      previous: async () => handlePlaylistControl(PlaylistDirection.PREVIOUS),
      next: async (options?: NextHandlerProps) =>
        handlePlaylistControl(
          PlaylistDirection.NEXT,
          options?.longTransition ?? false,
        ),
      forward: () => {
        seekBy(SEEK_STEP_SECONDS);
      },
      backward: () => {
        seekBy(-SEEK_STEP_SECONDS);
      },
      credit: () => {
        toggleCreditOverlay();
      },
      web: () => {
        window.open(
          joinPaths([
            import.meta.env.VITE_FRONTEND_URL,
            ROUTES.VIEW_DREAM,
            queue.playingDream?.uuid,
          ]),
          "_blank",
        );
      },
      help: () => {},
      status: () => {},
      capture: () => {},
      report: () => {},
      reset_playlist: () => {},
      fullscreen: () => {
        toggleFullscreen();
      },
      repeat: () => {
        toggleRepeatMode();
      },
      shuffle: () => {
        toggleShuffleMode();
      },
      ...speedControls,
    }),
    [
      queue,
      brightness,
      speedControls,
      speedLevel,
      setSpeed,
      setPlayerBrightness,
      togglePaused,
      seekBy,
      toggleCreditOverlay,
      toggleFullscreen,
      toggleRepeatMode,
      toggleShuffleMode,
      handlePlaylistControl,
      preloadNavigationVideos,
    ],
  );

  useEffect(() => {
    emit(WEB_CLIENT_STATUS_EVENT, { active: isWebClientActive });
    return () => {
      emit(WEB_CLIENT_STATUS_EVENT, { active: false });
    };
  }, [isWebClientActive, emit]);

  // Re-sync web client active status after socket (re)connect so server has
  // the correct state for the new socket id
  useEffect(() => {
    const handleConnect = () => {
      emit(WEB_CLIENT_STATUS_EVENT, { active: isWebClientActive });
    };
    const handleReconnect = () => {
      emit(WEB_CLIENT_STATUS_EVENT, { active: isWebClientActive });
    };

    socket?.on("connect", handleConnect);
    socket?.on("reconnect", handleReconnect);
    return () => {
      socket?.off("connect", handleConnect);
      socket?.off("reconnect", handleReconnect);
    };
  }, [socket, isWebClientActive, emit]);

  // Listen new remote control events from the server
  useSocketEventListener<RemoteControlEventData>(
    NEW_REMOTE_CONTROL_EVENT,
    async (data?: RemoteControlEventData) => {
      const event = data?.event as RemoteEvent;
      if (!event) {
        return;
      }

      /**
       * Handle dream events
       */
      if (event === REMOTE_CONTROLS.PLAY_DREAM.event) {
        const newDream = await fetchDream(data?.uuid);
        if (!newDream?.video) return;

        if (isWebClientActive) {
          await playDreamWithHistory(newDream);
        } else {
          queue.playingDream = newDream;
          void preloadVideo(newDream.video);
          queue.resetHistory();
          preloadNavigationVideos(queue.refreshNavigation());
          // Update current dream in client cache so UI (e.g., CurrentDream) reflects the change immediately
          setCurrentUserDreamOptimistically(newDream);
        }
        return;
      }

      if (event === REMOTE_CONTROLS.PLAYING.event) {
        void refreshCurrentDream();
      }

      // Only react to other events when the web player is active
      if (!isWebClientActive) {
        return;
      }

      // execute handler synced with event
      void handlers?.[event]?.();

      /**
       * Handle playlist events
       */
      if (event === REMOTE_CONTROLS.PLAY_PLAYLIST.event) {
        const playlist = await refreshCurrentPlaylist();

        if (playlist?.uuid) {
          const items = await fetchAllPlaylistItems(playlist.uuid);
          queue.playlist = { ...playlist, items };
          const newDream = items.find((i) => Boolean(i.dreamItem))?.dreamItem;

          if (newDream) {
            queue.resetHistory();
            void playDreamWithHistory(newDream);
          }
        }
      }

      if (event === REMOTE_CONTROLS.RESET_PLAYLIST.event) {
        void refreshCurrentPlaylist();
      }
    },
  );

  // register events on videojs instance
  useEffect(() => {
    const handleTimeUpdate = async () => {
      const remainingTime = getRemainingTime();

      if (Number.isNaN(remainingTime)) return;

      // start transition when we reach threshold
      if (
        // verify if should start a native transition
        // LONG_CROSSFADE_DURATION / 2
        // should be triggered with half of time of the transition duration so that it takes 5 seconds in total between the two dreams?
        remainingTime <= LONG_CROSSFADE_DURATION / 2 &&
        // if is a concatenated transition, do not run a long transition
        !queue.navigation?.isNextConcatenated &&
        // verify transition lock state
        !transitioningRef.current
      ) {
        // lock transitioning and wait for the change
        await handlers.next({ longTransition: true });
      }
    };

    // ended event just in case TIMEUPDATE is skipped (i.e. a concatenated kf)
    const handleEnded = async () => {
      // lock transitioning and wait for the change
      await handlers.next();
    };

    const cleanup1 = addEventListener(
      VIDEOJS_EVENTS.TIMEUPDATE,
      handleTimeUpdate,
    );
    const cleanup2 = addEventListener(VIDEOJS_EVENTS.ENDED, handleEnded);

    return () => {
      cleanup1();
      cleanup2();
    };
  }, [queue, getRemainingTime, handlers, addEventListener]);

  // hook to update credit overlay after dream changed
  useEffect(() => {
    if (showCreditOverlayRef.current) {
      updateCreditOverlay();
    }
  }, [activePlayer, updateCreditOverlay]);

  useEffect(() => {
    if (!isReady) return;

    const dream =
      currentDream ??
      defaultPlaylistDreams.find((d) => !queue.isDisliked(d.uuid));
    if (!dream) return;

    queue.playingDream = dream;
    if (startRequestedRef.current) {
      startRequestedRef.current = false;
      void playDreamWithHistory(dream);
    } else {
      void preloadVideo(dream.video);
    }
  }, [
    queue,
    isReady,
    currentDream,
    defaultPlaylistDreams,
    preloadVideo,
    playDreamWithHistory,
  ]);

  // Update playing playlist and lazily fetch its items for navigation
  useEffect(() => {
    // If same playlist, skip
    if (queue.playlist?.uuid === currentPlaylist?.uuid) {
      return;
    }
    queue.playlist = currentPlaylist;

    if (currentPlaylist?.uuid) {
      void fetchAllPlaylistItems(currentPlaylist.uuid).then((items) => {
        if (queue.playlist?.uuid === currentPlaylist.uuid) {
          queue.playlist = { ...currentPlaylist, items };
        }
      });
    }
  }, [queue, currentPlaylist]);

  useEffect(() => {
    queue.setDefaultDreams(defaultPlaylistDreams);
  }, [queue, defaultPlaylistDreams]);

  // Update disliked dreams and clean them from history
  useEffect(() => {
    queue.setDislikes(dislikedDreams);
  }, [queue, dislikedDreams]);

  const memoedValue = useMemo(
    () => ({
      isWebClientActive,
      speedLevel,
      isCreditOverlayVisible,
      isRepeatMode,
      isShuffleMode,
      startWebPlayer,
      stopWebPlayer,
    }),
    [
      isWebClientActive,
      speedLevel,
      isCreditOverlayVisible,
      isRepeatMode,
      isShuffleMode,
      startWebPlayer,
      stopWebPlayer,
    ],
  );

  return (
    <WebClientContext.Provider value={memoedValue}>
      {children}
    </WebClientContext.Provider>
  );
};

export default WebClientContext;
