import { z } from "zod";
import { RETURN_TO_PARAM } from "@infinidream/shared/constants/routes.constants";

const STORAGE_KEY = "auth:return-to";
const MAX_AGE_MS = 15 * 60 * 1000;

const originOf = (value: string, base?: string) => {
  try {
    return new URL(value, base).origin;
  } catch {
    return null;
  }
};

const studioUrlSchema = z
  .string()
  .refine((value) => originOf(value) === import.meta.env.VITE_STUDIO_URL);

const appPathSchema = z
  .string()
  .startsWith("/")
  .refine(
    (value) =>
      originOf(value, window.location.origin) === window.location.origin,
  );

const pendingReturnSchema = z.object({
  url: z.union([
    studioUrlSchema.transform((url) => ({ kind: "studio" as const, url })),
    appPathSchema.transform((path) => ({ kind: "app" as const, path })),
  ]),
  savedAt: z.number(),
});

const readStored = (): unknown => {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const store = (url: string) => {
  try {
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ url, savedAt: Date.now() }),
    );
  } catch {
    return;
  }
};

export const clearReturnTo = () => {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    return;
  }
};

export const captureReturnTo = () => {
  const requested = studioUrlSchema.safeParse(
    new URLSearchParams(window.location.search).get(RETURN_TO_PARAM),
  );
  if (!requested.success) return;

  store(requested.data);
};

export const rememberAppPath = (path: string) => {
  const requested = appPathSchema.safeParse(path);
  if (!requested.success) return;

  store(requested.data);
};

export const readReturnTo = () => {
  const pending = pendingReturnSchema.safeParse(readStored());
  if (!pending.success) return null;
  if (Date.now() - pending.data.savedAt > MAX_AGE_MS) return null;
  return pending.data.url;
};
