import { Header } from "@/components/shared/header/header";
import AboutPage from "@/components/pages/about/about.page";
import ConfirmForgotPassword from "@/components/pages/confirm-forgot-password/confirm-forgot-password.page";
import FeedPage from "@/components/pages/feed/feed.page";
import HelpPage from "@/components/pages/help/help.page";
import InstallPage from "@/components/pages/install/install.page";
import LearnMorePage from "@/components/pages/learn-more/learn-more.page";
import MyDreamsPage from "@/components/pages/my-dreams/my-dreams.page";
import ProfilePage from "@/components/pages/profile/profile.page";
import UserFeedPage from "@/components/pages/user-feed/user-feed.page";
import InvitesPage from "@/components/pages/invites/invites.page";
import ReportsPage from "@/components/pages/reports/reports.page";
import TermsOfServicePage from "@/components/pages/terms-of-service/terms-of-service.page";
import ViewDreamPage from "@/components/pages/view-dream/view-dream.page";
import ViewPlaylistPage from "@/components/pages/view-playlist/view-playlist.page";
import ViewKeyframePage from "@/components/pages/view-keyframe/view-keyframe.page";
import { ROLES } from "@infinidream/shared/constants/role.constants";
import {
  ROUTES,
  STUDIO_ROUTES,
} from "@infinidream/shared/constants/routes.constants";
import {
  Navigate,
  Outlet,
  createBrowserRouter,
  useLocation,
} from "react-router-dom";
import ProtectedRoute from "./protected-route";
import { CreatePage } from "@/components/pages/create/create.page";
import { Footer } from "@/components/shared";
import { AuthenticatePage } from "@/components/pages/authenticate/authenticate.page";
import { LoginPage } from "@/components/pages/login/login.page";
import { MagicPage } from "@/components/pages/magic/magic.page";
import { SignupPage } from "@/components/pages/signup/signup.page";
import PublicRoute from "@/routes/public-route";
import PlaylistsFeedPage from "@/components/pages/playlist-feed/playlist-feed";
import PlaygroundPage from "@/components/pages/playground/playground.page";
import { StudioLayout } from "@/components/pages/studio/studio.layout";
import { StudioProjectsPage } from "@/components/pages/studio/studio-projects.page";
import NotFoundPage from "@/components/pages/not-found/not-found.page";
import UnsubscribePage from "@/components/pages/unsubscribe/unsubscribe.page";
import { useEffect } from "react";
import ReactGA from "react-ga4";
import { PageContainer } from "@/components/shared/container/page-container";
import RemoteControlPage from "@/components/pages/remote-control/remote-control.page";
import Providers, { withProviders } from "@/providers/providers";
import { PlayerTray } from "@/components/shared/player-tray/player-tray";
import ScrollToHashElement from "@/components/shared/scroll-to-hash/scroll-to-hash";
import useAuth from "@infinidream/shared/hooks/useAuth";
import { useDesktopClient } from "@infinidream/shared/hooks/useDesktopClient";
import { useVideoJs } from "@infinidream/shared/hooks/useVideoJS";
import useSocket from "@infinidream/shared/hooks/useSocket";

export const RootElement = () => {
  const location = useLocation();
  const { user } = useAuth();
  const { isActive: isDesktopActive } = useDesktopClient();
  const { isReady: isVideoReady } = useVideoJs();
  const { connectedDevicesCount, hasWebPlayer } = useSocket();

  const shouldShowTray =
    Boolean(user) &&
    location.pathname !== ROUTES.REMOTE_CONTROL &&
    !isVideoReady &&
    (isDesktopActive || ((connectedDevicesCount ?? 0) > 1 && !!hasWebPlayer));

  /**
   * Register pageview on location changes
   */
  useEffect(() => {
    ReactGA.send({
      hitType: "pageview",
      page: window.location.pathname + window.location.search,
    });
  }, [location]);

  return (
    <PageContainer>
      <ScrollToHashElement />
      <Header />
      <Outlet />
      <Footer />
      {shouldShowTray && <PlayerTray />}
    </PageContainer>
  );
};

const RootElementWithProviders = withProviders(...Providers)(RootElement);
const NotFoundPageWithProviders = withProviders(...Providers)(NotFoundPage);
const StudioRouteWithProviders = withProviders(...Providers)(() => (
  <ProtectedRoute allowedRoles={[ROLES.CREATOR_GROUP, ROLES.ADMIN_GROUP]}>
    <StudioLayout notFound={<NotFoundPage />} />
  </ProtectedRoute>
));
const StudioProjectsRouteWithProviders = withProviders(...Providers)(() => (
  <ProtectedRoute allowedRoles={[ROLES.CREATOR_GROUP, ROLES.ADMIN_GROUP]}>
    <StudioProjectsPage />
  </ProtectedRoute>
));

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
    path: STUDIO_ROUTES.PROJECTS,
    element: <StudioProjectsRouteWithProviders />,
    errorElement: <NotFoundPageWithProviders />,
  },
  {
    path: STUDIO_ROUTES.EDITOR,
    element: <StudioRouteWithProviders />,
    errorElement: <NotFoundPageWithProviders />,
  },
  {
    path: STUDIO_ROUTES.PROJECT,
    element: <StudioRouteWithProviders />,
    errorElement: <NotFoundPageWithProviders />,
  },
]);

export default router;
