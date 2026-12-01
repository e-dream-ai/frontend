import Bugsnag from "@bugsnag/js";
import ReactGA from "react-ga4";
import { SharedProviders } from "@infinidream/shared/context/shared-providers";
import { ROUTES } from "@infinidream/shared/constants/routes.constants";
import type { User } from "@infinidream/shared/types/auth.types";
import { FEED_QUERY_KEY } from "@/api/feed/query/useFeed";
import { RANKED_FEED_QUERY_KEY } from "@/api/feed/query/useRankedFeed";
import { GROUPED_FEED_QUERY_KEY } from "@/api/feed/query/useGroupedFeed";
import router from "@/routes/router";

const FEED_QUERY_KEYS = [
  FEED_QUERY_KEY,
  RANKED_FEED_QUERY_KEY,
  GROUPED_FEED_QUERY_KEY,
];

const identifyUser = (user: User) => {
  ReactGA.set({ userId: String(user.uuid) });
  Bugsnag.setUser(user.uuid, user.email, user.name);
};
const redirectToRoot = () => router.navigate(ROUTES.ROOT);
const redirectToSignIn = () =>
  router.navigate(ROUTES.SIGNIN, { replace: true });

export const SharedProvider: React.FC<{
  children?: React.ReactNode;
}> = ({ children }) => (
  <SharedProviders
    onLogin={identifyUser}
    onLogoutSuccess={redirectToRoot}
    onUnauthorized={redirectToSignIn}
    listQueryKeys={FEED_QUERY_KEYS}
  >
    {children}
  </SharedProviders>
);

export default SharedProvider;
