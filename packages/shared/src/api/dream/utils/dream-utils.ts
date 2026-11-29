import queryClient from "../../query-client";
import type { ApiResponse } from "../../../types/api.types";
import type { Dream } from "../../../types/dream.types";
import { CURRENT_DREAM_QUERY_KEY } from "../query/useCurrentDream";

export const setCurrentUserDreamOptimistically = (newDream: Dream) => {
  queryClient.setQueryData<ApiResponse<{ dream: Dream }>>(
    [CURRENT_DREAM_QUERY_KEY],
    (old) => ({
      ...old!,
      data: { dream: newDream },
    }),
  );
};
