import { useHttpInterceptors } from "../hooks/useHttpInterceptors";
import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { User } from "../types/auth.types";
import useLogout from "../api/auth/useLogout";
import { toast } from "react-toastify";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
  authenticatedUserQuery,
  useAuthenticateUser,
} from "../api/user/query/useAuthenticateUser";

type AuthContextType = {
  user: User | null;
  isLoading: boolean;
  isLoggingOut: boolean;
  isSessionExpired: boolean;
  login: (user: User) => void;
  authenticateUser: () => Promise<void>;
  logout: (options?: LogoutOptions) => Promise<void>;
};

type LogoutOptions = {
  callFetchLogout?: boolean;
};

export const AuthContext = createContext<AuthContextType>(
  {} as AuthContextType,
);

type AuthProviderProps = {
  children?: React.ReactNode;
  onLogin: (user: User) => void;
  onLogoutSuccess: () => void;
  onUnauthorized: () => void;
};

export const AuthProvider: React.FC<AuthProviderProps> = ({
  children,
  onLogin,
  onLogoutSuccess,
  onUnauthorized,
}) => {
  const { refetch: authUserRefetch } = useAuthenticateUser();
  const { mutateAsync: logoutMutateAsync, isPending: isLoggingOut } =
    useLogout();
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSessionVerified, setIsSessionVerified] = useState<boolean>(false);

  const [user, setUser] = useState<User | null>(null);
  const [isSessionExpired, setIsSessionExpired] = useState<boolean>(false);

  const login = useCallback(
    (user: User) => {
      setUser(user);
      setIsSessionExpired(false);
      onLogin(user);
    },
    [onLogin],
  );

  const fetchLogout = useCallback(async () => {
    try {
      const data = await logoutMutateAsync();

      if (data.success) {
        toast.success(t("modal.logout.user_logged_out_successfully"));
        onLogoutSuccess();
      } else {
        toast.error(
          `${t("modal.logout.error_signingout_user")} ${data.message}`,
        );
      }
    } catch {
      toast.error(t("modal.logout.error_signingout_user"));
    }
  }, [t, logoutMutateAsync, onLogoutSuccess]);

  const logout = useCallback(
    async ({ callFetchLogout = false }: LogoutOptions = {}) => {
      if (callFetchLogout) {
        await fetchLogout();
      }

      setUser(null);
      queryClient.clear();
    },
    [fetchLogout, queryClient],
  );

  const runSessionCheck = useCallback(
    async (fetchUser: () => Promise<User | undefined>) => {
      try {
        setIsLoading(true);
        const fetchedUser = await fetchUser();
        if (fetchedUser) {
          login(fetchedUser);
        }
      } catch {
        logout();
      }
      setIsLoading(false);
      setIsSessionVerified(true);
    },
    [login, logout],
  );

  const authenticateUser = useCallback(
    () =>
      runSessionCheck(async () => (await authUserRefetch()).data?.data?.user),
    [runSessionCheck, authUserRefetch],
  );

  const expireSession = useCallback(async () => {
    setIsSessionExpired(true);
    await logout();
    onUnauthorized();
  }, [logout, onUnauthorized]);

  useHttpInterceptors(expireSession);

  useEffect(() => {
    if (isSessionVerified) return;
    runSessionCheck(() =>
      queryClient
        .fetchQuery(authenticatedUserQuery({ skipUnauthorizedHandler: true }))
        .then(
          (response) => response.data?.user,
          () => undefined,
        ),
    );
  }, [isSessionVerified, queryClient, runSessionCheck]);

  const memoedValue = useMemo(
    () => ({
      user,
      isLoading,
      isLoggingOut,
      isSessionExpired,
      login,
      authenticateUser,
      logout,
    }),
    [
      user,
      isLoading,
      isLoggingOut,
      isSessionExpired,
      login,
      authenticateUser,
      logout,
    ],
  );

  return (
    <AuthContext.Provider value={memoedValue}>{children}</AuthContext.Provider>
  );
};

export default AuthContext;
