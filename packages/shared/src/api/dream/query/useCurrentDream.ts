import { useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { JSON_HEADERS } from "../../../constants/auth.constants";
import { axiosClient } from "../../../client/axios.client";
import type { DreamResponse } from "./useDream";

export const CURRENT_DREAM_QUERY_KEY = "getCurrentDream";

const getCurrentDream = () =>
  axiosClient
    .get<DreamResponse>(`/v2/auth/dream/current`, { headers: JSON_HEADERS })
    .then((res) => res.data);

export const useCurrentDream = () => {
  const { data, refetch, isPending, isRefetching } = useQuery({
    queryKey: [CURRENT_DREAM_QUERY_KEY],
    queryFn: getCurrentDream,
    enabled: false,
  });

  const refreshCurrentDream = useCallback(
    async () => (await refetch()).data?.data?.dream,
    [refetch],
  );

  return {
    currentDream: data?.data?.dream,
    isLoadingCurrentDream: isPending || isRefetching,
    refreshCurrentDream,
  };
};
