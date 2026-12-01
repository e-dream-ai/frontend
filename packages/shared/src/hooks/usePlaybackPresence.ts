import { useDesktopPresence } from "./useDesktopPresence";
import useSocket from "./useSocket";

export const usePlaybackPresence = () => {
  const { connectedDevicesCount, hasWebPlayer } = useSocket();
  const isDesktopActive = useDesktopPresence();

  return {
    isDesktopActive,
    hasRemoteClient:
      isDesktopActive ||
      ((connectedDevicesCount ?? 0) > 1 && Boolean(hasWebPlayer)),
  };
};
