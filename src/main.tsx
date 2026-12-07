import { enableDragDropTouch } from "@dragdroptouch/drag-drop-touch";
import ReactDOM from "react-dom/client";
import App from "./App";
import { ErrorFallback } from "@infinidream/shared/components/error-fallback/error-fallback";
import { initI18n } from "@infinidream/shared/i18n/init-i18n";
import { OfflineHandler } from "@infinidream/shared/components/offline-handler/offline-handler";
import { StyledProvider } from "@infinidream/shared/styles/styled-provider";
import { startTelemetry } from "@infinidream/shared/telemetry/telemetry";
import { clearLegacyStorage } from "@/utils/legacy-storage.util";
import { captureReturnTo } from "@/utils/return-to.util";
import { reloadOnStaleChunk } from "@/utils/stale-chunk.util";
import strings from "./i18n/en.json";
import { TELEMETRY_KEYS, configureSharedFromEnv } from "./shared-config";

configureSharedFromEnv();
clearLegacyStorage();
captureReturnTo();
reloadOnStaleChunk();
initI18n(strings);

enableDragDropTouch(undefined, undefined, {
  isPressHoldMode: true,
  pressHoldDelayMS: 300,
  allowDragScroll: true,
});

const ErrorBoundary = startTelemetry(TELEMETRY_KEYS);

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <ErrorBoundary FallbackComponent={ErrorFallback}>
    <StyledProvider>
      <OfflineHandler>
        <App />
      </OfflineHandler>
    </StyledProvider>
  </ErrorBoundary>,
);
