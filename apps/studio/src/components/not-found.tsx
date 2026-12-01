import { STUDIO_ROUTES } from "@infinidream/shared/constants/routes.constants";
import { StudioMessageScreen } from "./studio-message";
import { BackLink } from "./studio-message.styled";

export const NotFound = () => (
  <StudioMessageScreen
    title="Page not found"
    action={<BackLink to={STUDIO_ROUTES.PROJECTS}>Back to playlists</BackLink>}
  >
    There is nothing at this address.
  </StudioMessageScreen>
);
