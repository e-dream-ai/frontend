import Bugsnag from "@bugsnag/js";
import ReactGA from "react-ga4";
import { AuthProvider as AP } from "@infinidream/shared/context/auth.context";
import { ROUTES } from "@infinidream/shared/constants/routes.constants";
import type { User } from "@infinidream/shared/types/auth.types";
import router from "@/routes/router";

const identifyUser = (user: User) => {
  ReactGA.set({ userId: String(user.uuid) });
  Bugsnag.setUser(user.uuid, user.email, user.name);
};
const redirectToRoot = () => router.navigate(ROUTES.ROOT);
const redirectToSignIn = () => router.navigate(ROUTES.SIGNIN);

export const AuthProvider: React.FC<{
  children?: React.ReactNode;
}> = ({ children }) => (
  <AP
    onLogin={identifyUser}
    onLogoutSuccess={redirectToRoot}
    onUnauthorized={redirectToSignIn}
  >
    {children}
  </AP>
);

export default AuthProvider;
