import { useMutation, useQueryClient } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import { ApiResponse } from "@infinidream/shared/types/api.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import { editorProjectKeys } from "@infinidream/shared/api/editor-project/editor-project.keys";

export const DELETE_EDITOR_PROJECT_MUTATION_KEY = "deleteEditorProject";

const deleteEditorProject = async (uuid: string) =>
  axiosClient
    .delete(`/v2/editor-projects/${uuid}`, {
      headers: JSON_HEADERS,
    })
    .then((res) => res.data);

export const useDeleteEditorProject = () => {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<{ uuid: string }>, Error, string>(
    deleteEditorProject,
    {
      mutationKey: [DELETE_EDITOR_PROJECT_MUTATION_KEY],
      onSuccess: (_response, uuid) => {
        queryClient.removeQueries({ queryKey: editorProjectKeys.detail(uuid) });
        void queryClient.invalidateQueries({
          queryKey: editorProjectKeys.lists(),
        });
      },
    },
  );
};
