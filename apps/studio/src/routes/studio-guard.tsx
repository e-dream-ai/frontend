import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { RouteLoader } from "@infinidream/shared/components/route-loader/route-loader";
import { ROLES } from "@infinidream/shared/constants/role.constants";
import useAuth from "@infinidream/shared/hooks/useAuth";
import type { User } from "@infinidream/shared/types/auth.types";
import { goToMainApp, goToSignIn, isSignInLoop } from "./main-app";
import { SignInRequired } from "./sign-in-required";

const canUseStudio = (user: User) =>
  user.role?.name === ROLES.CREATOR_GROUP ||
  user.role?.name === ROLES.ADMIN_GROUP;

const SignedOut = () => {
  const [isLoop] = useState(isSignInLoop);

  useEffect(() => {
    if (!isLoop) goToSignIn();
  }, [isLoop]);

  return isLoop ? <SignInRequired /> : <RouteLoader />;
};

const NotAllowed = () => {
  useEffect(goToMainApp, []);

  return <RouteLoader />;
};

export const StudioGuard = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) return <RouteLoader />;
  if (!user) return <SignedOut />;
  if (!canUseStudio(user)) return <NotAllowed />;

  return <Outlet />;
};
