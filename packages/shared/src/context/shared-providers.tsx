import { QueryClientProvider } from "@tanstack/react-query";
import queryClient from "../api/query-client";
import { JobProgressProvider } from "../components/dream-progress/job-progress-provider";
import { MainAppOriginProvider } from "../components/main-app-link/main-app-link";
import { ModalRootProvider } from "../components/modal/modal-root-provider";
import type { User } from "../types/auth.types";
import { AuthProvider } from "./auth.context";
import { DesktopPresenceProvider } from "./desktop-presence.context";
import { PermissionProvider } from "./permission.context";
import { SocketProvider } from "./socket.context";

type SharedProvidersProps = {
  children?: React.ReactNode;
  onLogin: (user: User) => void;
  onLogoutSuccess: () => void;
  onUnauthorized: () => void;
  listQueryKeys?: readonly string[];
  mainAppOrigin?: string;
};

export const SharedProviders = ({
  children,
  onLogin,
  onLogoutSuccess,
  onUnauthorized,
  listQueryKeys,
  mainAppOrigin,
}: SharedProvidersProps) => (
  <QueryClientProvider client={queryClient}>
    <MainAppOriginProvider value={mainAppOrigin}>
      <AuthProvider
        onLogin={onLogin}
        onLogoutSuccess={onLogoutSuccess}
        onUnauthorized={onUnauthorized}
      >
        <ModalRootProvider>
          <PermissionProvider>
            <SocketProvider>
              <DesktopPresenceProvider>
                <JobProgressProvider listQueryKeys={listQueryKeys}>
                  {children}
                </JobProgressProvider>
              </DesktopPresenceProvider>
            </SocketProvider>
          </PermissionProvider>
        </ModalRootProvider>
      </AuthProvider>
    </MainAppOriginProvider>
  </QueryClientProvider>
);
