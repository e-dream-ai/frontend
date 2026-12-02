const RELOADED_AT_KEY = "stale-chunk-reloaded-at";
const RELOAD_COOLDOWN_MS = 30_000;

const reloadedRecently = (): boolean => {
  try {
    const reloadedAt = Number(sessionStorage.getItem(RELOADED_AT_KEY));
    if (Date.now() - reloadedAt < RELOAD_COOLDOWN_MS) return true;
    sessionStorage.setItem(RELOADED_AT_KEY, String(Date.now()));
    return false;
  } catch {
    return true;
  }
};

export const reloadOnStaleChunk = (): void => {
  window.addEventListener("vite:preloadError", () => {
    if (reloadedRecently()) return;
    window.location.reload();
  });
};
