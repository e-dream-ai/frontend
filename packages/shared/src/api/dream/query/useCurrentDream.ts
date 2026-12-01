import { useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { JSON_HEADERS } from "../../../constants/auth.constants";
import { axiosClient } from "../../../client/axios.client";
import useAuth from "../../../hooks/useAuth";
import type { DreamResponse } from "./useDream";

export const CURRENT_DREAM_QUERY_KEY = "getCurrentDream";

const getCurrentDream = () =>
  axiosClient
    .get<DreamResponse>(`/v2/auth/dream/current`, { headers: JSON_HEADERS })
    .then((res) => res.data);

export const useCurrentDream = () => {
  const { user } = useAuth();
  const { data, refetch, isFetching } = useQuery({
    queryKey: [CURRENT_DREAM_QUERY_KEY],
    queryFn: getCurrentDream,
    enabled: Boolean(user),
    staleTime: Infinity,
  });

  const refreshCurrentDream = useCallback(
    async () => (await refetch()).data?.data?.dream,
    [refetch],
  );

  return {
    currentDream: data?.data?.dream,
    isLoadingCurrentDream: isFetching,
    refreshCurrentDream,
  };
};
