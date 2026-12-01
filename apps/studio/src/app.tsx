import { RouterProvider } from "react-router-dom";
import { ToastRoot } from "@infinidream/shared/components/toast-root/toast-root";
import { SharedProviders } from "@infinidream/shared/context/shared-providers";
import { identifyUser } from "@infinidream/shared/telemetry/telemetry";
import { MAIN_APP_ORIGIN, goToMainApp, goToSignIn } from "@/routes/main-app";
import { router } from "@/routes/router";

export const App = () => (
  <>
    <ToastRoot />
    <SharedProviders
      onLogin={identifyUser}
      onLogoutSuccess={goToMainApp}
      onUnauthorized={goToSignIn}
      mainAppOrigin={MAIN_APP_ORIGIN}
    >
      <RouterProvider router={router} />
    </SharedProviders>
  </>
);
