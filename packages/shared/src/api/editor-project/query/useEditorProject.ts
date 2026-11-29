import { JSON_HEADERS } from "../../../constants/auth.constants";
import useApiQuery from "../../shared/useApiQuery";
import { axiosClient } from "../../../client/axios.client";
import { editorProjectKeys } from "../editor-project.keys";
import type { ApiResponse } from "../../../types/api.types";
import type { EditorProject } from "../../../types/editor-project.types";

type EditorProjectResponse = {
  project: EditorProject;
};

export const editorProjectPath = (uuid?: string) =>
  `/v2/editor-projects/${uuid ?? ""}`;

export const editorProjectDetailQuery = (uuid: string) => ({
  queryKey: editorProjectKeys.detail(uuid),
  queryFn: () =>
    axiosClient
      .get<ApiResponse<EditorProjectResponse>>(editorProjectPath(uuid), {
        headers: JSON_HEADERS,
      })
      .then((res) => res.data),
  staleTime: Infinity,
});

export const useEditorProject = (uuid?: string, enabled = true) =>
  useApiQuery<EditorProjectResponse>(
    editorProjectKeys.detail(uuid),
    editorProjectPath(uuid),
    {
      enabled: enabled && Boolean(uuid),
      staleTime: Infinity,
      placeholderData: undefined,
    },
  );
