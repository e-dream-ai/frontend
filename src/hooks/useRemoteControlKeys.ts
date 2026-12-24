import { useEffect } from "react";
import type { RemoteControlEvent } from "@infinidream/shared/types/remote-control.types";
import {
  getKeyCommand,
  isRepeatableCommand,
} from "@/utils/remote-control-keys.util";

/** Turns key presses anywhere on the page into remote control commands. */
export const useRemoteControlKeys = (
  onCommand: (command: RemoteControlEvent) => void,
  isEnabled: boolean,
) => {
  useEffect(() => {
    if (!isEnabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const command = getKeyCommand(event);
      if (!command) return;

      event.preventDefault();
      if (event.repeat && !isRepeatableCommand(command)) return;
      onCommand(command);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onCommand, isEnabled]);
};
