import { Header } from "@/components/shared/header/header";
import { ROLES } from "@infinidream/shared/constants/role.constants";
import { ROUTES } from "@infinidream/shared/constants/routes.constants";
import {
  Navigate,
  Outlet,
  createBrowserRouter,
  useLocation,
} from "react-router-dom";
import ProtectedRoute from "./protected-route";
import { StudioRedirect } from "./studio-redirect";
import { LEGACY_STUDIO_PATH } from "@/constants/studio.constants";
import { Footer } from "@/components/shared";
import PublicRoute from "@/routes/public-route";
import NotFoundPage from "@/components/pages/not-found/not-found.page";
import { Suspense, lazy, useEffect } from "react";
import { trackPageview } from "@infinidream/shared/telemetry/telemetry";
import { PageContainer } from "@/components/shared/container/page-container";
import Providers, { withProviders } from "@/providers/providers";
import { PlayerTray } from "@/components/shared/player-tray/player-tray";
import ScrollToHashElement from "@/components/shared/scroll-to-hash/scroll-to-hash";
import useAuth from "@infinidream/shared/hooks/useAuth";
import { usePlaybackPresence } from "@infinidream/shared/hooks/usePlaybackPresence";
import { useVideoJs } from "@/hooks/useVideoJS";
import { RouteLoader } from "@infinidream/shared/components/route-loader/route-loader";

const AboutPage = lazy(() => import("@/components/pages/about/about.page"));
const ConfirmForgotPassword = lazy(
  () =>
    import(
      "@/components/pages/confirm-forgot-password/confirm-forgot-password.page"
    ),
);
const FeedPage = lazy(() => import("@/components/pages/feed/feed.page"));
const HelpPage = lazy(() => import("@/components/pages/help/help.page"));
const InstallPage = lazy(
  () => import("@/components/pages/install/install.page"),
);
const LearnMorePage = lazy(
  () => import("@/components/pages/learn-more/learn-more.page"),
);
const MyDreamsPage = lazy(
  () => import("@/components/pages/my-dreams/my-dreams.page"),
);
const ProfilePage = lazy(
  () => import("@/components/pages/profile/profile.page"),
);
const UserFeedPage = lazy(
  () => import("@/components/pages/user-feed/user-feed.page"),
);
const InvitesPage = lazy(
  () => import("@/components/pages/invites/invites.page"),
);
const ReportsPage = lazy(
  () => import("@/components/pages/reports/reports.page"),
);
const TermsOfServicePage = lazy(
  () => import("@/components/pages/terms-of-service/terms-of-service.page"),
);
const ViewDreamPage = lazy(
  () => import("@/components/pages/view-dream/view-dream.page"),
);
const ViewPlaylistPage = lazy(
  () => import("@/components/pages/view-playlist/view-playlist.page"),
);
const ViewKeyframePage = lazy(
  () => import("@/components/pages/view-keyframe/view-keyframe.page"),
);
const PlaylistsFeedPage = lazy(
  () => import("@/components/pages/playlist-feed/playlist-feed"),
);
const PlaygroundPage = lazy(
  () => import("@/components/pages/playground/playground.page"),
);
const UnsubscribePage = lazy(
  () => import("@/components/pages/unsubscribe/unsubscribe.page"),
);
const RemoteControlPage = lazy(
  () => import("@/components/pages/remote-control/remote-control.page"),
);
const CreatePage = lazy(() =>
  import("@/components/pages/create/create.page").then((m) => ({
    default: m.CreatePage,
  })),
);
const AuthenticatePage = lazy(() =>
  import("@/components/pages/authenticate/authenticate.page").then((m) => ({
    default: m.AuthenticatePage,
  })),
);
const LoginPage = lazy(() =>
  import("@/components/pages/login/login.page").then((m) => ({
    default: m.LoginPage,
  })),
);
const MagicPage = lazy(() =>
  import("@/components/pages/magic/magic.page").then((m) => ({
    default: m.MagicPage,
  })),
);
const SignupPage = lazy(() =>
  import("@/components/pages/signup/signup.page").then((m) => ({
    default: m.SignupPage,
  })),
);

export const RootElement = () => {
  const location = useLocation();
  const { user } = useAuth();
  const { hasRemoteClient } = usePlaybackPresence();
  const { isReady: isVideoReady } = useVideoJs();

  const shouldShowTray =
    Boolean(user) &&
    location.pathname !== ROUTES.REMOTE_CONTROL &&
    !isVideoReady &&
    hasRemoteClient;

  /**
   * Register pageview on location changes
   */
  useEffect(() => {
    trackPageview();
  }, [location.pathname]);

  return (
    <PageContainer>
      <ScrollToHashElement />
      <Header />
      <Suspense fallback={<RouteLoader />}>
        <Outlet />
      </Suspense>
      <Footer />
      {shouldShowTray && <PlayerTray />}
    </PageContainer>
  );
};

const RootElementWithProviders = withProviders(...Providers)(RootElement);
const NotFoundPageWithProviders = withProviders(...Providers)(NotFoundPage);

export const router = createBrowserRouter([
  {
    path: ROUTES.ROOT,
    element: <RootElementWithProviders />,
    errorElement: <NotFoundPageWithProviders />,
    children: [
      {
        path: ROUTES.ROOT,
        element: (
          <ProtectedRoute
            allowedRoles={[
              ROLES.USER_GROUP,
              ROLES.CREATOR_GROUP,
              ROLES.ADMIN_GROUP,
            ]}
          >
            <Navigate to={ROUTES.REMOTE_CONTROL} replace />;
          </ProtectedRoute>
        ),
      },
      {
        path: ROUTES.CONFIRM_FORGOT_PASSWORD,
        element: <ConfirmForgotPassword />,
      },
      {
        path: `${ROUTES.PLAYGROUND}/*`,
        element: (
          <ProtectedRoute allowedRoles={[ROLES.ADMIN_GROUP]}>
            <PlaygroundPage />
          </ProtectedRoute>
        ),
      },
      {
        path: `${ROUTES.CREATE}/*`,
        element: (
          <ProtectedRoute
            allowedRoles={[
              ROLES.USER_GROUP,
              ROLES.CREATOR_GROUP,
              ROLES.ADMIN_GROUP,
            ]}
          >
            <CreatePage />
          </ProtectedRoute>
        ),
      },
      {
        path: `${ROUTES.VIEW_DREAM}/:uuid`,
        element: (
          <ProtectedRoute
            allowedRoles={[
              ROLES.USER_GROUP,
              ROLES.CREATOR_GROUP,
              ROLES.ADMIN_GROUP,
            ]}
          >
            <ViewDreamPage />
          </ProtectedRoute>
        ),
      },
      {
        path: ROUTES.MY_DREAMS,
        element: (
          <ProtectedRoute
            allowedRoles={[
              ROLES.USER_GROUP,
              ROLES.CREATOR_GROUP,
              ROLES.ADMIN_GROUP,
            ]}
          >
            <MyDreamsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: ROUTES.FEED,
        element: (
          <ProtectedRoute
            allowedRoles={[
              ROLES.USER_GROUP,
              ROLES.CREATOR_GROUP,
              ROLES.ADMIN_GROUP,
            ]}
          >
            <FeedPage />
          </ProtectedRoute>
        ),
      },
      {
        path: ROUTES.PLAYLISTS,
        element: (
          <ProtectedRoute
            allowedRoles={[
              ROLES.USER_GROUP,
              ROLES.CREATOR_GROUP,
              ROLES.ADMIN_GROUP,
            ]}
          >
            <PlaylistsFeedPage />
          </ProtectedRoute>
        ),
      },
      {
        path: `${ROUTES.VIEW_PLAYLIST}/:uuid`,
        element: (
          <ProtectedRoute
            allowedRoles={[
              ROLES.USER_GROUP,
              ROLES.CREATOR_GROUP,
              ROLES.ADMIN_GROUP,
            ]}
          >
            <ViewPlaylistPage />
          </ProtectedRoute>
        ),
      },
      {
        path: `${ROUTES.VIEW_KEYFRAME}/:uuid`,
        element: (
          <ProtectedRoute
            allowedRoles={[
              ROLES.USER_GROUP,
              ROLES.CREATOR_GROUP,
              ROLES.ADMIN_GROUP,
            ]}
          >
            <ViewKeyframePage />
          </ProtectedRoute>
        ),
      },
      {
        path: ROUTES.MY_PROFILE,
        element: (
          <ProtectedRoute
            allowedRoles={[
              ROLES.USER_GROUP,
              ROLES.CREATOR_GROUP,
              ROLES.ADMIN_GROUP,
            ]}
          >
            <ProfilePage isMyProfile />
          </ProtectedRoute>
        ),
      },
      {
        path: ROUTES.REMOTE_CONTROL,
        element: (
          <ProtectedRoute
            allowedRoles={[
              ROLES.USER_GROUP,
              ROLES.CREATOR_GROUP,
              ROLES.ADMIN_GROUP,
            ]}
          >
            <RemoteControlPage />
          </ProtectedRoute>
        ),
      },
      {
        path: ROUTES.INVITES,
        element: (
          <ProtectedRoute allowedRoles={[ROLES.ADMIN_GROUP]}>
            <InvitesPage />
          </ProtectedRoute>
        ),
      },
      {
        path: ROUTES.REPORTS,
        element: (
          <ProtectedRoute allowedRoles={[ROLES.ADMIN_GROUP]}>
            <ReportsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: `${ROUTES.PROFILE}/:uuid`,
        element: (
          <ProtectedRoute
            allowedRoles={[
              ROLES.USER_GROUP,
              ROLES.CREATOR_GROUP,
              ROLES.ADMIN_GROUP,
            ]}
          >
            <ProfilePage />
          </ProtectedRoute>
        ),
      },
      {
        path: `${ROUTES.PROFILE}/:uuid${ROUTES.USER_FEED}`,
        element: (
          <ProtectedRoute
            allowedRoles={[
              ROLES.USER_GROUP,
              ROLES.CREATOR_GROUP,
              ROLES.ADMIN_GROUP,
            ]}
          >
            <UserFeedPage />
          </ProtectedRoute>
        ),
      },
      {
        path: ROUTES.HELP,
        element: (
          <ProtectedRoute
            allowedRoles={[
              ROLES.USER_GROUP,
              ROLES.CREATOR_GROUP,
              ROLES.ADMIN_GROUP,
            ]}
          >
            <HelpPage />
          </ProtectedRoute>
        ),
      },
      {
        path: ROUTES.LEARN_MORE,
        element: (
          <ProtectedRoute
            allowedRoles={[
              ROLES.USER_GROUP,
              ROLES.CREATOR_GROUP,
              ROLES.ADMIN_GROUP,
            ]}
          >
            <LearnMorePage />
          </ProtectedRoute>
        ),
      },
      {
        path: ROUTES.AUTHENTICATE,
        element: (
          <PublicRoute>
            <AuthenticatePage />
          </PublicRoute>
        ),
      },
      {
        path: ROUTES.SIGNIN,
        element: (
          <PublicRoute>
            <LoginPage />
          </PublicRoute>
        ),
      },
      {
        path: ROUTES.MAGIC,
        element: (
          <PublicRoute>
            <MagicPage />
          </PublicRoute>
        ),
      },
      {
        path: ROUTES.SIGNUP,
        element: (
          <PublicRoute>
            <SignupPage />
          </PublicRoute>
        ),
      },
      {
        path: ROUTES.UNSUBSCRIBE,
        element: <UnsubscribePage />,
      },
      {
        path: ROUTES.ABOUT,
        element: <AboutPage />,
      },
      {
        path: ROUTES.INSTALL,
        element: <InstallPage />,
      },
      {
        path: ROUTES.TERMS_OF_SERVICE,
        element: <TermsOfServicePage />,
      },
    ],
  },
  {
    path: `${LEGACY_STUDIO_PATH}/*`,
    element: <StudioRedirect />,
  },
]);

export default router;
