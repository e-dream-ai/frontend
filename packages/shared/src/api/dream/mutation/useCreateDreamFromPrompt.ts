import { useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosClient } from "../../../client/axios.client";
import { JSON_HEADERS } from "../../../constants/auth.constants";
import type { ApiResponse } from "../../../types/api.types";
import type { Dream } from "../../../types/dream.types";
import { MY_DREAMS_QUERY_KEY } from "../dream.keys";

interface CreateDreamFromPromptParams {
  name: string;
  prompt: string;
  description?: string;
  sourceUrl?: string;
  draft?: boolean;
}

const createDreamFromPrompt = async (
  params: CreateDreamFromPromptParams,
): Promise<ApiResponse<{ dream: Dream }>> => {
  const { data } = await axiosClient.post<ApiResponse<{ dream: Dream }>>(
    "/v1/dream",
    params,
    {
      headers: JSON_HEADERS,
    },
  );
  return data;
};

export const useCreateDreamFromPrompt = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<{ dream: Dream }>,
    Error,
    CreateDreamFromPromptParams
  >({
    mutationFn: createDreamFromPrompt,
    mutationKey: ["createDreamFromPrompt"],
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [MY_DREAMS_QUERY_KEY] });
    },
  });
};
