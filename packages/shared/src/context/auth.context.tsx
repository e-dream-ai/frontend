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
import { useAuthenticateUser } from "../api/user/query/useAuthenticateUser";
import type { Dream } from "../types/dream.types";
import type { Playlist } from "../types/playlist.types";
import useCurrentDream from "../api/dream/query/useCurrentDream";
import useCurrentPlaylist from "../api/playlist/query/useCurrentPlaylist";

type AuthContextType = {
  user: User | null;
  currentDream?: Dream;
  currentPlaylist?: Playlist;
  isLoading: boolean;
  isLoggingOut: boolean;
  isLoadingCurrentDream: boolean;
  isLoadingCurrentPlaylist: boolean;
  login: (user: User) => void;
  authenticateUser: () => Promise<void>;
  logout: (options?: LogoutOptions) => Promise<void>;
  refreshCurrentDream: () => Promise<Dream | undefined>;
  refreshCurrentPlaylist: () => Promise<Playlist | undefined>;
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
  const authenticateUserQuery = useAuthenticateUser();
  const logoutMutation = useLogout();
  /**
   * Take `authUserRefetch` and `logoutMutateAsync` from query/mutation since
   * need to avoid using query/mutation on `useCallback` array deps since causes rerender issues
   */
  const { refetch: authUserRefetch } = authenticateUserQuery;
  const { mutateAsync: logoutMutateAsync } = logoutMutation;
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSessionVerified, setIsSessionVerified] = useState<boolean>(false);

  const [user, setUser] = useState<User | null>(null);

  // current dream
  const {
    data: currentDreamData,
    refetch: refetchCurrentDream,
    isLoading: isLoadingCD,
    isRefetching: isRefetchingCD,
  } = useCurrentDream();
  const currentDream = currentDreamData?.data?.dream;
  const isLoadingCurrentDream = isLoadingCD || isRefetchingCD;

  // current playlist
  const {
    data: currentPlaylistData,
    refetch: refetchCurrentPlaylist,
    isLoading: isLoadingCP,
    isRefetching: isRefetchingCP,
  } = useCurrentPlaylist();
  const currentPlaylist = currentPlaylistData?.data?.playlist;
  const isLoadingCurrentPlaylist = isLoadingCP || isRefetchingCP;

  const isLoggingOut = logoutMutation.isLoading;

  const login = useCallback(
    (user: User) => {
      setUser(user);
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
    async (options: LogoutOptions = { callFetchLogout: false }) => {
      const { callFetchLogout = true } = options;

      if (callFetchLogout) {
        await fetchLogout();
      }

      setUser(null);
      queryClient.clear();
    },
    [fetchLogout, queryClient],
  );

  const authenticateUser = useCallback(async () => {
    try {
      setIsLoading(true);
      const authenticateUserRequest = await authUserRefetch();
      const fetchedUser = authenticateUserRequest.data?.data?.user;

      if (fetchedUser) {
        login(fetchedUser);
      }
      setIsLoading(false);
      setIsSessionVerified(true);
    } catch {
      logout();
      setIsLoading(false);
      setIsSessionVerified(true);
    }
  }, [authUserRefetch, login, logout]);

  const refreshCurrentDream = useCallback(async () => {
    const refetchData = await refetchCurrentDream();
    return refetchData?.data?.data?.dream;
  }, [refetchCurrentDream]);

  const refreshCurrentPlaylist = useCallback(async () => {
    const refetchData = await refetchCurrentPlaylist();
    return refetchData?.data?.data?.playlist;
  }, [refetchCurrentPlaylist]);

  useHttpInterceptors({ logout, onUnauthorized });

  useEffect(() => {
    // If sesion is not verified, authenticateUser
    if (!isSessionVerified) {
      authenticateUser();
    }
  }, [isSessionVerified, authenticateUser]);

  const memoedValue = useMemo(
    () => ({
      user,
      isLoading,
      isLoggingOut,
      isLoadingCurrentDream,
      isLoadingCurrentPlaylist,
      currentDream,
      currentPlaylist,
      refreshCurrentDream,
      refreshCurrentPlaylist,
      login,
      authenticateUser,
      logout,
    }),
    [
      user,
      isLoading,
      isLoggingOut,
      isLoadingCurrentDream,
      isLoadingCurrentPlaylist,
      currentDream,
      currentPlaylist,
      refreshCurrentDream,
      refreshCurrentPlaylist,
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
