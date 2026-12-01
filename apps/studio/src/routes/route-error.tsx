import { useEffect } from "react";
import { isRouteErrorResponse, useRouteError } from "react-router-dom";
import Bugsnag from "@bugsnag/js";
import { STUDIO_ROUTES } from "@infinidream/shared/constants/routes.constants";
import { NotFound } from "@/components/not-found";
import { StudioMessageScreen } from "@/components/studio-message";
import { BackLink } from "@/components/studio-message.styled";

export const RouteError = () => {
  const error = useRouteError();
  const isMissingRoute = isRouteErrorResponse(error) && error.status === 404;

  useEffect(() => {
    if (!isMissingRoute && error instanceof Error) Bugsnag.notify(error);
  }, [error, isMissingRoute]);

  if (isMissingRoute) return <NotFound />;

  return (
    <StudioMessageScreen
      title="Something went wrong"
      action={
        <BackLink to={STUDIO_ROUTES.PROJECTS} reloadDocument>
          Back to playlists
        </BackLink>
      }
    >
      Studio hit an unexpected error. Your saved work is safe.
    </StudioMessageScreen>
  );
};
