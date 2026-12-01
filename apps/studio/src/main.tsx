import ReactDOM from "react-dom/client";
import { ErrorFallback } from "@infinidream/shared/components/error-fallback/error-fallback";
import { OfflineHandler } from "@infinidream/shared/components/offline-handler/offline-handler";
import { initI18n } from "@infinidream/shared/i18n/init-i18n";
import { StyledProvider } from "@infinidream/shared/styles/styled-provider";
import { startTelemetry } from "@infinidream/shared/telemetry/telemetry";
import { App } from "./app";

initI18n();

const ErrorBoundary = startTelemetry({ appType: "studio" });

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <ErrorBoundary FallbackComponent={ErrorFallback}>
    <StyledProvider>
      <OfflineHandler>
        <App />
      </OfflineHandler>
    </StyledProvider>
  </ErrorBoundary>,
);
