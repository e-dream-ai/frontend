import { useCallback } from "react";
import { NEW_REMOTE_CONTROL_EVENT } from "@infinidream/shared/constants/remote-control.constants";
import { useCurrentDream } from "@infinidream/shared/api/dream/query/useCurrentDream";
import { useDesktopClient } from "@/hooks/useDesktopClient";
import { usePlaybackPresence } from "@infinidream/shared/hooks/usePlaybackPresence";
import { useSocket } from "@infinidream/shared/hooks/useSocket";
import { useWebClient } from "@/hooks/useWebClient";
import type { RemoteControlEvent } from "@infinidream/shared/types/remote-control.types";
import { usePlaybackMetrics } from "@/hooks/usePlaybackMetrics";

export const usePlaybackSession = () => {
  const { emit } = useSocket();
  const presence = usePlaybackPresence();
  const { currentDream, isLoadingCurrentDream } = useCurrentDream();
  const webClient = useWebClient();
  const desktopClient = useDesktopClient();
  const metrics = usePlaybackMetrics();
  const { isWebClientActive } = webClient;
  const { isDesktopActive, hasRemoteClient } = presence;
  const { isCreditOverlayVisible, isRepeatMode, isShuffleMode } =
    isWebClientActive || !isDesktopActive ? webClient : desktopClient;

  const send = useCallback(
    (event: RemoteControlEvent) => {
      emit(NEW_REMOTE_CONTROL_EVENT, {
        event,
        isWebClientEvent: isWebClientActive,
      });
    },
    [emit, isWebClientActive],
  );

  return {
    isWebClientActive,
    isDesktopActive,
    hasRemoteClient,
    isAnyClientActive: hasRemoteClient || isWebClientActive,
    currentDream,
    isLoadingCurrentDream,
    isCreditOverlayVisible,
    isRepeatMode,
    isShuffleMode,
    metrics,
    send,
  };
};
