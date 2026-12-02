import { configureShared } from "@infinidream/shared/config/shared-config";
import type { SharedEnvironment } from "@infinidream/shared/config/shared-config";

const ENVIRONMENTS: Partial<Record<string, SharedEnvironment>> = {
  prod: "production",
  stage: "stage",
  development: "development",
};

export const configureSharedFromEnv = () =>
  configureShared({
    apiUrl: import.meta.env.VITE_BACKEND_URL || undefined,
    socketUrl: import.meta.env.VITE_SOCKET_URL || undefined,
    clientVersion: import.meta.env.VITE_COMMIT_REF,
    environment: ENVIRONMENTS[import.meta.env.MODE],
  });

export const TELEMETRY_KEYS = {
  bugsnagApiKey: import.meta.env.VITE_BUGSNAG_API_KEY,
  gaMeasurementId: import.meta.env.VITE_GA_MEASUREMENT_ID,
  gtmId: import.meta.env.VITE_GTM_ID,
};
