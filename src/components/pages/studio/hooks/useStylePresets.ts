import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import useAuth from "@infinidream/shared/hooks/useAuth";
import { ApiResponse } from "@infinidream/shared/types/api.types";
import type { StylePreset } from "@infinidream/shared/types/style-preset.types";
import type { ImageModel } from "@infinidream/shared/types/studio.types";

export const STYLE_PRESETS_QUERY_KEY = "studioStylePresets";

const STALE_TIME = 5 * 60_000;

type StylePresetsResponse = ApiResponse<{ presets: StylePreset[] }>;

const fetchStylePresets = (model: ImageModel, signal?: AbortSignal) =>
  axiosClient
    .get<StylePresetsResponse>("/v1/style-presets", {
      params: { model },
      headers: JSON_HEADERS,
      signal,
    })
    .then((res) => res.data);

const selectPresets = (response: StylePresetsResponse) =>
  response.data?.presets ?? [];

export const useStylePresets = (model: ImageModel) => {
  const { user } = useAuth();
  return useQuery<StylePresetsResponse, AxiosError, StylePreset[]>({
    queryKey: [STYLE_PRESETS_QUERY_KEY, model],
    queryFn: ({ signal }) => fetchStylePresets(model, signal),
    enabled: Boolean(user),
    select: selectPresets,
    staleTime: STALE_TIME,
  });
};

export const usePrefetchStylePresets = () => {
  const queryClient = useQueryClient();
  return (model: ImageModel) =>
    queryClient.prefetchQuery({
      queryKey: [STYLE_PRESETS_QUERY_KEY, model],
      queryFn: ({ signal }) => fetchStylePresets(model, signal),
      staleTime: STALE_TIME,
    });
};
