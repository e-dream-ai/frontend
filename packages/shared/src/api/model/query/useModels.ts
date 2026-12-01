import { useQuery } from "@tanstack/react-query";
import { JSON_HEADERS } from "../../../constants/auth.constants";
import useAuth from "../../../hooks/useAuth";
import type { ApiResponse } from "../../../types/api.types";
import { axiosClient } from "../../../client/axios.client";
import type { ModelCatalogEntry } from "../../../types/model.types";

export const MODELS_QUERY_KEY = "getModels";

export type ModelsResponse = ApiResponse<{ models: ModelCatalogEntry[] }>;

const getModels = (mediaType?: string) =>
  axiosClient
    .get<ModelsResponse>(`/v1/models`, {
      params: mediaType ? { mediaType } : undefined,
      headers: JSON_HEADERS,
    })
    .then((res) => res.data);

type HookParams<TData> = {
  mediaType?: "video" | "image";
  select?: (data: ModelsResponse) => TData;
};

export const useModels = <TData = ModelsResponse>({
  mediaType,
  select,
}: HookParams<TData> = {}) => {
  const { user } = useAuth();
  return useQuery<ModelsResponse, Error, TData>({
    queryKey: [MODELS_QUERY_KEY, mediaType ?? "all"],
    queryFn: () => getModels(mediaType),
    enabled: Boolean(user),
    staleTime: Infinity,
    select,
  });
};
