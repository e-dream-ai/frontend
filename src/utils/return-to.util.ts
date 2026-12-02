import { z } from "zod";
import { RETURN_TO_PARAM } from "@infinidream/shared/constants/routes.constants";

const STORAGE_KEY = "auth:return-to";
const MAX_AGE_MS = 15 * 60 * 1000;

const originOf = (value: string) => {
  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
};

const returnUrlSchema = z
  .string()
  .refine((value) => originOf(value) === import.meta.env.VITE_STUDIO_URL);

const pendingReturnSchema = z.object({
  url: returnUrlSchema,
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

export const clearReturnTo = () => {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    return;
  }
};

export const captureReturnTo = () => {
  const requested = returnUrlSchema.safeParse(
    new URLSearchParams(window.location.search).get(RETURN_TO_PARAM),
  );
  if (!requested.success) return;

  try {
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ url: requested.data, savedAt: Date.now() }),
    );
  } catch {
    return;
  }
};

export const readReturnTo = () => {
  const pending = pendingReturnSchema.safeParse(readStored());
  if (!pending.success) return null;
  if (Date.now() - pending.data.savedAt > MAX_AGE_MS) return null;
  return pending.data.url;
};
