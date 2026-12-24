import { REMOTE_CONTROLS } from "@infinidream/shared/constants/remote-control.constants";
import type { RemoteControlEvent } from "@infinidream/shared/types/remote-control.types";

/**
 * Up and down vote in the native client, but here they scroll the page, and a
 * vote cast by scrolling is too easy to miss. Voting takes a click.
 */
const PAGE_KEYS = new Set(["ArrowUp", "ArrowDown"]);

const KEY_TO_COMMAND = new Map<string, RemoteControlEvent>(
  Object.values(REMOTE_CONTROLS).flatMap(({ event, triggerKey }) =>
    triggerKey && !PAGE_KEYS.has(triggerKey)
      ? triggerKey
          .split(", ")
          .map((key): [string, RemoteControlEvent] => [
            key.toLowerCase(),
            event,
          ])
      : [],
  ),
);

/** Commands that step a value, so holding the key down may repeat them. */
const REPEATABLE_COMMANDS = new Set<RemoteControlEvent>([
  REMOTE_CONTROLS.PLAYBACK_SLOWER.event,
  REMOTE_CONTROLS.PLAYBACK_FASTER.event,
  REMOTE_CONTROLS.BRIGHTER.event,
  REMOTE_CONTROLS.DARKER.event,
  REMOTE_CONTROLS.FORWARD.event,
  REMOTE_CONTROLS.BACKWARD.event,
]);

/**
 * An open dialog or menu. react-menu keeps a closed menu in the page and only
 * marks it with a class.
 */
const OPEN_OVERLAY_SELECTOR =
  '[aria-modal="true"], [role="menu"]:not(.szh-menu--state-closed)';

const isTypingTarget = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    target.matches('input, textarea, select, [role="textbox"]'));

/**
 * The remote control command a key press stands for, or undefined when the key
 * belongs to the page: it is no command, it is a browser shortcut, something
 * else handled it, the user is typing, or a dialog or menu is open.
 */
export const getKeyCommand = (
  event: KeyboardEvent,
): RemoteControlEvent | undefined => {
  if (event.defaultPrevented) return undefined;
  if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)
    return undefined;

  // Caps Lock reports letters in upper case.
  const command = KEY_TO_COMMAND.get(event.key.toLowerCase());
  if (!command) return undefined;

  if (isTypingTarget(event.target) || isTypingTarget(document.activeElement))
    return undefined;
  if (document.querySelector(OPEN_OVERLAY_SELECTOR)) return undefined;

  return command;
};

/** Whether a held-down key should send its command again. */
export const isRepeatableCommand = (command: RemoteControlEvent): boolean =>
  REPEATABLE_COMMANDS.has(command);
