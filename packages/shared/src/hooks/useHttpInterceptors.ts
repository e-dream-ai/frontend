import { useEffect } from "react";
import type { AxiosError, InternalAxiosRequestConfig } from "axios";
import { axiosClient } from "../client/axios.client";

type UnauthorizedHandlers = {
  logout: () => Promise<void>;
  onUnauthorized: () => void;
};

let handlers: UnauthorizedHandlers | undefined;
let isInstalled = false;
let isHandlingUnauthorized = false;

const addClientHeaders = (config: InternalAxiosRequestConfig) => {
  config.headers["Edream-Client-Type"] = "react";
  config.headers["Edream-Client-Version"] = import.meta.env.VITE_COMMIT_REF;
  return config;
};

const handleUnauthorized = async (error: AxiosError) => {
  if (
    error?.response?.status === 401 &&
    !error.config?.skipUnauthorizedHandler &&
    handlers &&
    !isHandlingUnauthorized
  ) {
    isHandlingUnauthorized = true;
    try {
      await handlers.logout();
      handlers.onUnauthorized();
    } finally {
      isHandlingUnauthorized = false;
    }
  }
  return Promise.reject(error);
};

const installInterceptors = () => {
  if (isInstalled) return;
  isInstalled = true;
  axiosClient.interceptors.request.use(addClientHeaders);
  axiosClient.interceptors.response.use(undefined, handleUnauthorized);
};

export const useHttpInterceptors = ({
  logout,
  onUnauthorized,
}: UnauthorizedHandlers) => {
  useEffect(() => {
    handlers = { logout, onUnauthorized };
  }, [logout, onUnauthorized]);

  useEffect(installInterceptors, []);
};
