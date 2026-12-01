import { useMutation, useQueryClient } from "@tanstack/react-query";
import { JSON_HEADERS } from "../../../constants/auth.constants";
import type { ApiResponse } from "../../../types/api.types";
import { axiosClient } from "../../../client/axios.client";
import { editorProjectKeys } from "../editor-project.keys";
import type {
  CreateEditorProjectPayload,
  EditorProject,
} from "../../../types/editor-project.types";

export const CREATE_EDITOR_PROJECT_MUTATION_KEY = "createEditorProject";

type CreateEditorProjectResponse = ApiResponse<{ project: EditorProject }>;

const createEditorProject = (payload: CreateEditorProjectPayload) =>
  axiosClient
    .post<CreateEditorProjectResponse>("/v2/editor-projects", payload, {
      headers: JSON_HEADERS,
    })
    .then((res) => res.data);

export const useCreateEditorProject = () => {
  const queryClient = useQueryClient();

  return useMutation<
    CreateEditorProjectResponse,
    Error,
    CreateEditorProjectPayload
  >({
    mutationFn: createEditorProject,
    mutationKey: [CREATE_EDITOR_PROJECT_MUTATION_KEY],
    onSuccess: (response) => {
      const project = response.data?.project;
      if (project) {
        queryClient.setQueryData(
          editorProjectKeys.detail(project.uuid),
          response,
        );
      }
      void queryClient.invalidateQueries({
        queryKey: editorProjectKeys.lists(),
      });
    },
  });
};
