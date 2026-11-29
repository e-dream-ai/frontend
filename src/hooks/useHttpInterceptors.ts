import { useCallback, useEffect, useRef } from "react";
import { axiosClient } from "@/client/axios.client";
import queryClient from "@/api/query-client";

type InterceptorOptions = {
  logout: () => Promise<void>;
  onUnauthorized: () => void;
};

const generateRequestInterceptor = async () => {
  /**
   * Axios request middleware
   */
  return axiosClient.interceptors.request.use(
    async (config) => {
      /**
       * No needs extra config since auth changed to cookies
       */
      config.headers["Edream-Client-Type"] = "react";
      config.headers["Edream-Client-Version"] = import.meta.env.VITE_COMMIT_REF;

      return config;
    },
    () => {
      //
    },
  );
};

let isLoggingOut = false;

const generateResponseInterceptor = async ({
  logout,
  onUnauthorized,
}: InterceptorOptions) => {
  /**
   * Axios response middleware
   */
  return axiosClient.interceptors.response.use(
    (response) => response,
    async (error) => {
      if (error?.response?.status === 401) {
        if (!isLoggingOut) {
          isLoggingOut = true;
          queryClient.clear();
          await logout();
          onUnauthorized();
          isLoggingOut = false;
        }
        return Promise.reject(error);
      }

      return Promise.reject(error);
    },
  );
};

export const useHttpInterceptors = (
  { logout, onUnauthorized }: InterceptorOptions,
  deps: Array<unknown>,
) => {
  const requestInterceptorRef = useRef<number>();
  const responseInterceptorRef = useRef<number>();

  const generateInterceptors = useCallback(async () => {
    const requestInterceptor = await generateRequestInterceptor();

    const responseInterceptor = await generateResponseInterceptor({
      logout,
      onUnauthorized,
    });

    requestInterceptorRef.current = requestInterceptor;
    responseInterceptorRef.current = responseInterceptor;
  }, [logout, onUnauthorized]);

  const cleanInterceptors = () => {
    if (requestInterceptorRef.current) {
      axiosClient.interceptors.request.eject(requestInterceptorRef.current);
    }
    if (responseInterceptorRef.current) {
      axiosClient.interceptors.response.eject(responseInterceptorRef.current);
    }
  };

  useEffect(() => {
    generateInterceptors();
    return () => {
      cleanInterceptors();
    };
  }, [generateInterceptors, deps]);

  return [];
};
