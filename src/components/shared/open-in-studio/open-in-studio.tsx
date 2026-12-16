import type React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPaintBrush } from "@fortawesome/free-solid-svg-icons";
import type { SpaceProps } from "styled-system";
import { Button } from "@/components/shared";
import { buildStudioProjectPath } from "@infinidream/shared/constants/routes.constants";
import { studioUrl } from "@/constants/studio.constants";
import type { EditorProjectSummary } from "@infinidream/shared/types/editor-project.types";

type Props = {
  project?: EditorProjectSummary;
} & SpaceProps;

export const OpenInStudio: React.FC<Props> = ({ project, ...space }) => {
  if (!project) return null;

  const handleOpen = () =>
    window.location.assign(
      studioUrl(buildStudioProjectPath(project.editorId, project.uuid)),
    );

  return (
    <Button
      type="button"
      {...space}
      after={<FontAwesomeIcon icon={faPaintBrush} />}
      onClick={handleOpen}
    >
      Open in Studio
    </Button>
  );
};
