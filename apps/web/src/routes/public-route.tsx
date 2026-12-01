import { useEffect, useState } from "react";
import useAuth from "@infinidream/shared/hooks/useAuth";
import { Navigate, useLocation } from "react-router-dom";
import { RouteLoader } from "@infinidream/shared/components/route-loader/route-loader";
import { ROUTES } from "@infinidream/shared/constants/routes.constants";
import { clearReturnTo, readReturnTo } from "@/utils/return-to.util";

const AfterLogin = () => {
  const [returnTo] = useState(readReturnTo);

  useEffect(() => {
    if (!returnTo) return;
    clearReturnTo();
    window.location.replace(returnTo);
  }, [returnTo]);

  return returnTo ? (
    <RouteLoader />
  ) : (
    <Navigate to={ROUTES.PLAYLISTS} replace />
  );
};

export const PublicRoute: React.FC<{
  children?: React.ReactNode;
}> = ({ children }) => {
  const { user, isLoading } = useAuth();
  const location = useLocation();
  const state = location.state as { isEmailVerification?: boolean } | null;

  if (user && !isLoading) {
    if (location.pathname === ROUTES.MAGIC && state?.isEmailVerification) {
      return <Navigate to={ROUTES.HELP} replace />;
    }
    return <AfterLogin />;
  }

  if (isLoading) {
    return <></>;
  }

  return <>{children}</>;
};

export default PublicRoute;
