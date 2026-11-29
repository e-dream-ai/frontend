/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_BACKEND_URL?: string;
  readonly VITE_SOCKET_URL?: string;
  readonly VITE_FRONTEND_URL?: string;
  readonly VITE_IS_WEB_CLIENT_ACTIVE?: string;
  readonly VITE_COMMIT_REF: string;
}
