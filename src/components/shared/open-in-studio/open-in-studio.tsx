import type React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPaintBrush } from "@fortawesome/free-solid-svg-icons";
import { Button } from "@/components/shared";
import { buildStudioProjectPath } from "@infinidream/shared/constants/routes.constants";
import { studioUrl } from "@/constants/studio.constants";
import type { EditorProjectSummary } from "@infinidream/shared/types/editor-project.types";

type Props = {
  project?: EditorProjectSummary;
};

export const OpenInStudio: React.FC<Props> = ({ project }) => {
  if (!project) return null;

  const handleOpen = () =>
    window.location.assign(
      studioUrl(buildStudioProjectPath(project.editorId, project.uuid)),
    );

  return (
    <Button
      type="button"
      mr="1rem"
      after={<FontAwesomeIcon icon={faPaintBrush} />}
      onClick={handleOpen}
    >
      Open in Studio
    </Button>
  );
};
