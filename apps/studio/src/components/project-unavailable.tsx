import React from "react";
import { STUDIO_ROUTES } from "@infinidream/shared/constants/routes.constants";
import { StudioMessage } from "./studio-message";
import { BackLink } from "./studio-message.styled";

export const ProjectUnavailable: React.FC = () => (
  <StudioMessage
    title="This project isn't available"
    action={<BackLink to={STUDIO_ROUTES.PROJECTS}>Back to playlists</BackLink>}
  >
    It was deleted, or you don't have access to it.
  </StudioMessage>
);
