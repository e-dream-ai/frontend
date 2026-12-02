import useAuth from "@infinidream/shared/hooks/useAuth";
import { Navigate } from "react-router-dom";
import type { RoleType } from "@infinidream/shared/types/role.types";
import { ROUTES } from "@infinidream/shared/constants/routes.constants";
import { RouteLoader } from "@infinidream/shared/components/route-loader/route-loader";

export const ProtectedRoute: React.FC<{
  children?: React.ReactNode;
  allowedRoles?: Array<RoleType>;
}> = ({ children, allowedRoles }) => {
  const { user, isLoading, isSessionExpired } = useAuth();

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
