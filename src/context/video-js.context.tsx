import type { RefObject } from "react";
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { VideoJSEvent } from "@/constants/video-js.constants";
import {
  LONG_CROSSFADE_DURATION,
  PLAYBACK_TIME_SYNC_MS,
  PLAYER_POOL_SIZE,
  SHORT_CROSSFADE_DURATION,
  VIDEOJS_EVENTS,
} from "@/constants/video-js.constants";
import type { OverlayOptions } from "@/hooks/useVideoJSOverlay";
import { useVideoJSOverlay } from "@/hooks/useVideoJSOverlay";
import { useVideoFps } from "@/hooks/useVideoFps";
import { wait } from "@infinidream/shared/utils/function.util";

type CrossfadeOptions = {
  skipCrossfade: boolean;
  longTransition: boolean;
};

type VideoJSEventHandler = (event: Event) => void;

type VideoJSContextType = {
  isReady: boolean;
  activePlayer: string | null;
  crossfadeMs: number;
  videoWrapperRef: RefObject<HTMLDivElement | null>;
  registerPlayer: (
    id: string,
    element: HTMLVideoElement,
    layer: HTMLElement,
  ) => () => void;
  addEventListener: (
    event: VideoJSEvent,
    handler: VideoJSEventHandler,
  ) => () => void;
  setBrightness: (value: number) => void;
  playVideo: (src: string, options?: CrossfadeOptions) => Promise<boolean>;
  preloadVideo: (src: string) => Promise<boolean>;
  resume: () => boolean;
  togglePaused: () => boolean;
  seekBy: (seconds: number) => void;
  getRemainingTime: () => number;
  toggleFullscreen: () => void;
  setPlaybackRate: (playbackRate: number) => void;
  showOverlay: (options: OverlayOptions) => Promise<void>;
  hideOverlay: (id?: string) => Promise<void>;
};

type VideoJSMetrics = {
  currentTime: number;
  duration: number;
  fps: number;
};

type PlayerInstance = {
  id: string;
  element: HTMLVideoElement;
  layer: HTMLElement;
  lastUsed: number;
  src: string | null;
  isPreloaded: boolean;
};

const DEFAULT_CROSSFADE: CrossfadeOptions = {
  skipCrossfade: false,
  longTransition: false,
};

const getCrossfadeMs = ({ skipCrossfade, longTransition }: CrossfadeOptions) =>
  skipCrossfade
    ? 0
    : (longTransition ? LONG_CROSSFADE_DURATION : SHORT_CROSSFADE_DURATION) *
      1000;

const waitForMetadata = (element: HTMLVideoElement) => {
  const listeners = new AbortController();
  const options = { signal: listeners.signal };

  return new Promise<void>((resolve, reject) => {
    element.addEventListener(
      VIDEOJS_EVENTS.LOADEDMETADATA,
      () => resolve(),
      options,
    );
    element.addEventListener(
      VIDEOJS_EVENTS.ERROR,
      () => reject(element.error),
      options,
    );
  }).finally(() => listeners.abort());
};

const applyPlaybackRate = (element: HTMLVideoElement, playbackRate: number) => {
  element.defaultPlaybackRate = playbackRate;
  element.playbackRate = playbackRate;
};

const unloadVideo = (element: HTMLVideoElement) => {
  element.pause();
  element.removeAttribute("src");
  element.load();
};

const VideoJSContext = createContext<VideoJSContextType | undefined>(undefined);

export const VideoJSMetricsContext = createContext<VideoJSMetrics>({
  currentTime: 0,
  duration: 0,
  fps: 0,
});

export const VideoJSProvider = ({
  children,
}: {
  children?: React.ReactNode;
}) => {
  const playersPoolRef = useRef(new Map<string, PlayerInstance>());
  const activePlayerIdRef = useRef<string | null>(null);
  const eventHandlersRef = useRef(
    new Map<VideoJSEvent, Set<VideoJSEventHandler>>(),
  );
  const videoWrapperRef = useRef<HTMLDivElement>(null);
  const [isReady, setIsReady] = useState(false);
  const [activePlayerId, setActivePlayerId] = useState<string | null>(null);
  const [crossfadeMs, setCrossfadeMs] = useState(() =>
    getCrossfadeMs(DEFAULT_CROSSFADE),
  );
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const updateActivePlayer = useCallback((id: string | null) => {
    activePlayerIdRef.current = id;
    setActivePlayerId(id);
  }, []);

  const getActivePlayer = useCallback(
    () =>
      activePlayerIdRef.current
        ? playersPoolRef.current.get(activePlayerIdRef.current)
        : undefined,
    [],
  );

  const getActiveVideoElement = useCallback(
    () => getActivePlayer()?.element ?? null,
    [getActivePlayer],
  );

  const getActiveLayerElement = useCallback(
    () => getActivePlayer()?.layer ?? null,
    [getActivePlayer],
  );

  const fps = useVideoFps(getActiveVideoElement, activePlayerId);
  const { showOverlay, hideOverlay } = useVideoJSOverlay(getActiveLayerElement);

  const getInactivePlayers = useCallback(
    () =>
      Array.from(playersPoolRef.current.values()).filter(
        (player) => player.id !== activePlayerIdRef.current,
      ),
    [],
  );

  const toggleFullscreen = useCallback(async () => {
    const wrapper = videoWrapperRef.current;
    if (!wrapper) return;

    if (document.fullscreenElement === wrapper) {
      await document.exitFullscreen();
    } else {
      await wrapper.requestFullscreen();
    }
  }, []);

  const addEventListener = useCallback(
    (event: VideoJSEvent, handler: VideoJSEventHandler) => {
      const handlers = eventHandlersRef.current.get(event) ?? new Set();
      eventHandlersRef.current.set(event, handlers.add(handler));

      return () => {
        handlers.delete(handler);
      };
    },
    [],
  );

  const registerPlayer = useCallback(
    (id: string, element: HTMLVideoElement, layer: HTMLElement) => {
      const pool = playersPoolRef.current;
      const listeners = new AbortController();

      Object.values(VIDEOJS_EVENTS).forEach((event) =>
        element.addEventListener(
          event,
          (nativeEvent) => {
            if (activePlayerIdRef.current !== id) return;
            eventHandlersRef.current
              .get(event)
              ?.forEach((handler) => handler(nativeEvent));
          },
          { signal: listeners.signal },
        ),
      );
      pool.set(id, {
        id,
        element,
        layer,
        lastUsed: Date.now(),
        src: null,
        isPreloaded: false,
      });
      if (!activePlayerIdRef.current) updateActivePlayer(id);
      setIsReady(pool.size >= PLAYER_POOL_SIZE);

      return () => {
        listeners.abort();
        unloadVideo(element);
        pool.delete(id);
        if (activePlayerIdRef.current === id) updateActivePlayer(null);
        setIsReady(false);
      };
    },
    [updateActivePlayer],
  );

  useEffect(() => {
    const syncPlaybackTime = () => {
      const element = getActiveVideoElement();
      if (!element) return;

      setCurrentTime(element.currentTime);
      if (!Number.isNaN(element.duration)) setDuration(element.duration);
    };
    const resetPlaybackTime = () => {
      setCurrentTime(0);
      setDuration(0);
    };
    const unsubscribers = [
      addEventListener(VIDEOJS_EVENTS.TIMEUPDATE, syncPlaybackTime),
      addEventListener(VIDEOJS_EVENTS.LOADEDMETADATA, syncPlaybackTime),
      addEventListener(VIDEOJS_EVENTS.LOADSTART, resetPlaybackTime),
    ];
    const intervalId = window.setInterval(
      syncPlaybackTime,
      PLAYBACK_TIME_SYNC_MS,
    );

    return () => {
      unsubscribers.forEach((unsubscribe) => unsubscribe());
      window.clearInterval(intervalId);
    };
  }, [addEventListener, getActiveVideoElement]);

  const playVideo = useCallback(
    async (src: string, options = DEFAULT_CROSSFADE): Promise<boolean> => {
      const currentPlayer = getActivePlayer();
      const getSourcePriority = (player: PlayerInstance) => {
        if (player.src !== src) return 0;
        return player.isPreloaded ? 2 : 1;
      };
      const [nextPlayer] = getInactivePlayers().sort(
        (a, b) =>
          getSourcePriority(b) - getSourcePriority(a) ||
          a.lastUsed - b.lastUsed,
      );
      if (!src || !nextPlayer) return false;

      try {
        if (nextPlayer.src !== src) {
          nextPlayer.src = src;
          nextPlayer.element.src = src;
        }
        applyPlaybackRate(
          nextPlayer.element,
          currentPlayer?.element.playbackRate || 1,
        );
        nextPlayer.lastUsed = Date.now();

        await nextPlayer.element.play();

        const switchedAt = Date.now();
        const nextCrossfadeMs = getCrossfadeMs(options);
        if (currentPlayer) currentPlayer.lastUsed = switchedAt;
        nextPlayer.lastUsed = switchedAt;
        setCrossfadeMs(nextCrossfadeMs);
        updateActivePlayer(nextPlayer.id);

        if (nextCrossfadeMs) await wait(nextCrossfadeMs);

        if (currentPlayer) {
          currentPlayer.element.pause();
          currentPlayer.element.currentTime = 0;
        }

        return true;
      } catch {
        nextPlayer.isPreloaded = false;
        return false;
      }
    },
    [getActivePlayer, getInactivePlayers, updateActivePlayer],
  );

  const preloadVideo = useCallback(
    async (src: string): Promise<boolean> => {
      const isAlreadyPreloaded = Array.from(
        playersPoolRef.current.values(),
      ).some((player) => player.isPreloaded && player.src === src);
      if (isAlreadyPreloaded) return true;

      const [preloadPlayer] = getInactivePlayers().sort(
        (a, b) => a.lastUsed - b.lastUsed,
      );
      if (!src || !preloadPlayer) return false;

      try {
        preloadPlayer.src = src;
        preloadPlayer.isPreloaded = false;
        preloadPlayer.element.src = src;
        await waitForMetadata(preloadPlayer.element);
        preloadPlayer.isPreloaded = true;
        return true;
      } catch {
        return false;
      }
    },
    [getInactivePlayers],
  );

  const resume = useCallback(() => {
    const element = getActiveVideoElement();
    if (!element?.paused) return false;

    void element.play();
    return true;
  }, [getActiveVideoElement]);

  const togglePaused = useCallback(() => {
    const element = getActiveVideoElement();
    if (resume()) return false;

    element?.pause();
    return true;
  }, [getActiveVideoElement, resume]);

  const seekBy = useCallback(
    (seconds: number) => {
      const element = getActiveVideoElement();
      if (element) {
        element.currentTime = Math.max(0, element.currentTime + seconds);
      }
    },
    [getActiveVideoElement],
  );

  const getRemainingTime = useCallback(() => {
    const element = getActiveVideoElement();
    return element ? element.duration - element.currentTime : NaN;
  }, [getActiveVideoElement]);

  const setBrightness = useCallback((value: number) => {
    playersPoolRef.current.forEach((player) => {
      player.element.style.filter = `brightness(${value})`;
    });
  }, []);

  const setPlaybackRate = useCallback((playbackRate: number) => {
    playersPoolRef.current.forEach((player) =>
      applyPlaybackRate(player.element, playbackRate),
    );
  }, []);

  const contextValue = useMemo(
    () => ({
      isReady,
      activePlayer: activePlayerId,
      crossfadeMs,
      videoWrapperRef,
      registerPlayer,
      addEventListener,
      setBrightness,
      playVideo,
      preloadVideo,
      resume,
      togglePaused,
      seekBy,
      getRemainingTime,
      toggleFullscreen,
      setPlaybackRate,
      showOverlay,
      hideOverlay,
    }),
    [
      isReady,
      activePlayerId,
      crossfadeMs,
      registerPlayer,
      addEventListener,
      setBrightness,
      playVideo,
      preloadVideo,
      resume,
      togglePaused,
      seekBy,
      getRemainingTime,
      toggleFullscreen,
      setPlaybackRate,
      showOverlay,
      hideOverlay,
    ],
  );
  const metrics = useMemo(
    () => ({ currentTime, duration, fps }),
    [currentTime, duration, fps],
  );

  return (
    <VideoJSContext.Provider value={contextValue}>
      <VideoJSMetricsContext.Provider value={metrics}>
        {children}
      </VideoJSMetricsContext.Provider>
    </VideoJSContext.Provider>
  );
};

export default VideoJSContext;
