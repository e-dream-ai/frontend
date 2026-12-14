import { useEffect, useRef } from "react";
import useAuth from "@infinidream/shared/hooks/useAuth";
import { Navigate, createPath, useLocation } from "react-router-dom";
import type { RoleType } from "@infinidream/shared/types/role.types";
import { ROUTES } from "@infinidream/shared/constants/routes.constants";
import { RouteLoader } from "@infinidream/shared/components/route-loader/route-loader";
import { rememberAppPath } from "@/utils/return-to.util";

const useRememberSignedOutPage = ({
  isSignedIn,
  isLoading,
  isSessionExpired,
}: {
  isSignedIn: boolean;
  isLoading: boolean;
  isSessionExpired: boolean;
}) => {
  const location = useLocation();
  const hasBeenSignedIn = useRef(false);

  const isRoot = location.pathname === ROUTES.ROOT;
  const path = createPath(location);

  useEffect(() => {
    if (isSignedIn) {
      hasBeenSignedIn.current = true;
      return;
    }

    const loggedOutThemselves = hasBeenSignedIn.current && !isSessionExpired;
    if (isLoading || isRoot || loggedOutThemselves) return;

    rememberAppPath(path);
  }, [isSignedIn, isLoading, isSessionExpired, isRoot, path]);
};

export const ProtectedRoute: React.FC<{
  children?: React.ReactNode;
  allowedRoles?: Array<RoleType>;
}> = ({ children, allowedRoles }) => {
  const { user, isLoading, isSessionExpired } = useAuth();

  useRememberSignedOutPage({
    isSignedIn: Boolean(user),
    isLoading,
    isSessionExpired,
  });

  if (!user && !isLoading) {
    return (
      <Navigate to={isSessionExpired ? ROUTES.SIGNIN : ROUTES.ABOUT} replace />
    );
  }

  if (isLoading) {
    return <RouteLoader />;
  }

  if (allowedRoles && allowedRoles.indexOf(user?.role?.name as RoleType) < 0) {
    return <Navigate to={ROUTES.ROOT} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
