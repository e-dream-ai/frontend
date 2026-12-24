// @vitest-environment jsdom
import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useRemoteControlKeys } from "./useRemoteControlKeys";

const press = (
  key: string,
  init: KeyboardEventInit = {},
  target: Element = document.body,
) => {
  const event = new KeyboardEvent("keydown", {
    key,
    bubbles: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(event);
  return event;
};

describe("useRemoteControlKeys", () => {
  const onCommand = vi.fn();
  let hook: { unmount: () => void; rerender: (isEnabled: boolean) => void };

  beforeEach(() => {
    onCommand.mockClear();
    hook = renderHook(
      (isEnabled: boolean) => useRemoteControlKeys(onCommand, isEnabled),
      { initialProps: true },
    );
  });

  afterEach(() => {
    hook.unmount();
    document.body.innerHTML = "";
  });

  it.each([
    ["ArrowUp", "like_current_dream"],
    ["ArrowDown", "dislike_current_dream"],
    ["ArrowLeft", "previous"],
    ["ArrowRight", "next"],
    ["a", "playback_slower"],
    ["D", "playback_faster"],
    ["F1", "help"],
  ])("sends %s as %s and keeps it from the page", (key, command) => {
    const event = press(key);
    expect(onCommand.mock.calls).toEqual([[command]]);
    expect(event.defaultPrevented).toBe(true);
  });

  const expectLeftToPage = (event: KeyboardEvent) => {
    expect(onCommand).not.toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(false);
  };

  it("leaves keys that are no command to the page", () => {
    expectLeftToPage(press(" "));
  });

  it.each(["metaKey", "ctrlKey", "altKey", "shiftKey"])(
    "leaves shortcuts with %s to the browser",
    (modifier) => {
      expectLeftToPage(press("r", { [modifier]: true }));
    },
  );

  it.each(["<input>", "<textarea></textarea>", '<div role="textbox"></div>'])(
    "leaves keys typed into %s alone",
    (html) => {
      document.body.innerHTML = html;
      expectLeftToPage(press("a", {}, document.body.firstElementChild!));
    },
  );

  it.each([
    '<div role="dialog" aria-modal="true"></div>',
    '<ul role="menu" class="szh-menu szh-menu--state-open"></ul>',
  ])("does nothing while %s is open", (html) => {
    document.body.innerHTML = html;
    expectLeftToPage(press("ArrowDown"));
  });

  it("works again after a menu closes", () => {
    document.body.innerHTML =
      '<ul role="menu" class="szh-menu szh-menu--state-closed"></ul>';
    press("ArrowDown");
    expect(onCommand).toHaveBeenCalledOnce();
  });

  it("does nothing when something else handled the key", () => {
    document.body.innerHTML = "<button></button>";
    const button = document.body.firstElementChild!;
    button.addEventListener("keydown", (event) => event.preventDefault());
    press("ArrowDown", {}, button);
    expect(onCommand).not.toHaveBeenCalled();
  });

  it("repeats a held key only for commands that step a value", () => {
    expect(press("ArrowDown", { repeat: true }).defaultPrevented).toBe(true);
    expect(onCommand).not.toHaveBeenCalled();
    press("d", { repeat: true });
    expect(onCommand).toHaveBeenCalledOnce();
  });

  it("does nothing when disabled", () => {
    hook.rerender(false);
    expectLeftToPage(press("ArrowDown"));
  });
});
