import { z } from "zod";
import {
  ROUTES,
  buildSignInPath,
} from "@infinidream/shared/constants/routes.constants";

export const MAIN_APP_ORIGIN = import.meta.env.VITE_FRONTEND_URL;

const SIGN_IN_REDIRECT_KEY = "studio:sign-in-redirect-at";
const SIGN_IN_LOOP_WINDOW_MS = 30_000;

const timestampSchema = z.coerce.number().positive();

let isLeaving = false;

const leave = (url: string) => {
  if (isLeaving) return;
  isLeaving = true;
  window.location.replace(url);
};

const readLastSignInRedirect = () => {
  try {
    return sessionStorage.getItem(SIGN_IN_REDIRECT_KEY);
  } catch {
    return null;
  }
};

const rememberSignInRedirect = () => {
  try {
    sessionStorage.setItem(SIGN_IN_REDIRECT_KEY, String(Date.now()));
  } catch {
    return;
  }
};

export const signInPath = () => buildSignInPath(window.location.href);

export const isSignInLoop = () => {
  if (isLeaving) return false;
  const lastRedirect = timestampSchema.safeParse(readLastSignInRedirect());
  return (
    lastRedirect.success &&
    Date.now() - lastRedirect.data < SIGN_IN_LOOP_WINDOW_MS
  );
};

export const goToSignIn = () => {
  if (isLeaving) return;
  rememberSignInRedirect();
  leave(new URL(signInPath(), MAIN_APP_ORIGIN).href);
};

export const goToMainApp = () =>
  leave(new URL(ROUTES.ROOT, MAIN_APP_ORIGIN).href);
