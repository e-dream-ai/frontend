import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { JSON_HEADERS } from "../../../constants/auth.constants";
import type { ApiResponse } from "../../../types/api.types";
import { axiosClient } from "../../../client/axios.client";
import { editorProjectKeys } from "../editor-project.keys";
import { EDITOR_SESSION_ID, toLockedError } from "../editor-project-lock";
import type {
  EditorProject,
  UpdateEditorProjectPayload,
} from "../../../types/editor-project.types";

export const UPDATE_EDITOR_PROJECT_MUTATION_KEY = "updateEditorProject";

type UpdateEditorProjectResponse = ApiResponse<{ project: EditorProject }>;

export class EditorProjectConflictError extends Error {
  readonly serverProject?: EditorProject;

  constructor(message: string, serverProject?: EditorProject) {
    super(message);
    this.name = "EditorProjectConflictError";
    this.serverProject = serverProject;
  }
}

export const isEditorProjectConflict = (
  error: unknown,
): error is EditorProjectConflictError =>
  error instanceof EditorProjectConflictError;

const updateEditorProject = async ({
  uuid,
  ...body
}: UpdateEditorProjectPayload) => {
  try {
    const res = await axiosClient.put<UpdateEditorProjectResponse>(
      `/v2/editor-projects/${uuid}`,
      { ...body, sessionId: EDITOR_SESSION_ID },
      { headers: JSON_HEADERS },
    );
    return res.data;
  } catch (error) {
    const lockedError = toLockedError(error);
    if (lockedError) throw lockedError;

    if (
      axios.isAxiosError<ApiResponse<{ project?: EditorProject }>>(error) &&
      error.response?.status === 409
    ) {
      const { data } = error.response;
      throw new EditorProjectConflictError(
        data?.message ?? "This project was changed elsewhere.",
        data?.data?.project,
      );
    }
    throw error;
  }
};

export const useUpdateEditorProject = () => {
  const queryClient = useQueryClient();

  return useMutation<
    UpdateEditorProjectResponse,
    Error,
    UpdateEditorProjectPayload
  >({
    mutationFn: updateEditorProject,
    mutationKey: [UPDATE_EDITOR_PROJECT_MUTATION_KEY],
    retry: false,
    onSuccess: (response, { uuid }) => {
      queryClient.setQueryData(editorProjectKeys.detail(uuid), response);
      void queryClient.invalidateQueries({
        queryKey: editorProjectKeys.lists(),
      });
    },
    onError: (error, { uuid }) => {
      if (isEditorProjectConflict(error) && error.serverProject) {
        queryClient.setQueryData<UpdateEditorProjectResponse>(
          editorProjectKeys.detail(uuid),
          { success: true, data: { project: error.serverProject } },
        );
      }
    },
  });
};
