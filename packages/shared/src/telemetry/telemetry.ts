import Bugsnag from "@bugsnag/js";
import BugsnagPerformance from "@bugsnag/browser-performance";
import BugsnagPluginReact from "@bugsnag/plugin-react";
import React from "react";
import ReactGA from "react-ga4";
import TagManager from "react-gtm-module";
import { IS_DEV, IS_PRODUCTION, IS_STAGE } from "../constants/env.constants";
import type { User } from "../types/auth.types";

const EXTENSION_SCHEMES = [
  "chrome-extension://",
  "moz-extension://",
  "safari-extension://",
  "safari-web-extension://",
  "ms-browser-extension://",
  "edge-extension://",
];

const releaseStage = () => {
  if (IS_PRODUCTION) return "production";
  if (IS_STAGE) return "development";
  return "local";
};

const isFromBrowserExtension = (stack: unknown) => {
  if (typeof stack !== "string") return false;
  const lowered = stack.toLowerCase();
  return EXTENSION_SCHEMES.some((scheme) => lowered.includes(scheme));
};

type TelemetryOptions = {
  appType?: string;
};

export const startTelemetry = ({ appType }: TelemetryOptions = {}) => {
  Bugsnag.start({
    apiKey: import.meta.env.VITE_BUGSNAG_API_KEY,
    plugins: [new BugsnagPluginReact()],
    enabledReleaseStages: ["production", "development"],
    releaseStage: releaseStage(),
    appVersion: import.meta.env.VITE_COMMIT_REF,
    appType,
    onError: (event) => !isFromBrowserExtension(event.originalError?.stack),
  });
  BugsnagPerformance.start({ apiKey: import.meta.env.VITE_BUGSNAG_API_KEY });

  ReactGA.initialize(import.meta.env.VITE_GA_MEASUREMENT_ID, {
    gaOptions: { debug: IS_DEV, titleCase: false },
  });
  TagManager.initialize({ gtmId: import.meta.env.VITE_GTM_ID });

  return Bugsnag.getPlugin("react")!.createErrorBoundary(React);
};

export const identifyUser = (user: User) => {
  ReactGA.set({ userId: String(user.uuid) });
  Bugsnag.setUser(user.uuid, user.email, user.name);
};

export const trackPageview = () => {
  ReactGA.send({
    hitType: "pageview",
    page: window.location.pathname + window.location.search,
  });
};
