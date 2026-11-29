import { AuthProvider as AP } from "@/context/auth.context";
import { ROUTES } from "@/constants/routes.constants";
import router from "@/routes/router";

const redirectToRoot = () => router.navigate(ROUTES.ROOT);
const redirectToSignIn = () => router.navigate(ROUTES.SIGNIN);

export const AuthProvider: React.FC<{
  children?: React.ReactNode;
}> = ({ children }) => (
  <AP onLogoutSuccess={redirectToRoot} onUnauthorized={redirectToSignIn}>
    {children}
  </AP>
);

export default AuthProvider;
