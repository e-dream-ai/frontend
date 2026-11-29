import { REMOTE_CONTROLS } from "../constants/remote-control.constants";
import type { RemoteControlAction } from "../types/remote-control.types";

export const getRemoteControlEvent = (
  event?: string,
): RemoteControlAction | undefined =>
  Object.values(REMOTE_CONTROLS).find(
    (remoteControl) => remoteControl.event === event,
  );
