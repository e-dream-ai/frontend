import type {
  QueryFunctionContext,
  UseQueryOptions,
} from "@tanstack/react-query";
import { JSON_HEADERS } from "../../../constants/auth.constants";
import type { Dream } from "../../../types/dream.types";
import useApiQuery from "../../shared/useApiQuery";
import queryClient from "../../query-client";
import { axiosClient } from "../../../client/axios.client";
import type { ApiResponse } from "../../../types/api.types";

import { dreamKeys } from "../dream.keys";

export type DreamResponse = ApiResponse<{ dream: Dream }>;

export const getDreamResponse = async (uuid: string, signal?: AbortSignal) => {
  const res = await axiosClient.get<DreamResponse>(`/v1/dream/${uuid}`, {
    headers: JSON_HEADERS,
    signal,
  });
  return res.data;
};

export const dreamQuery = (uuid: string) => ({
  queryKey: dreamKeys.detail(uuid),
  queryFn: ({ signal }: QueryFunctionContext) => getDreamResponse(uuid, signal),
});

export type DreamQueryOptions = UseQueryOptions<
  DreamResponse,
  unknown,
  Dream | undefined
>;

export const selectDream = (response: DreamResponse) => response.data?.dream;

export const fetchDream = async (
  uuid?: string,
  { staleTime }: { staleTime?: number } = {},
) => {
  if (!uuid) return;
  const response = await queryClient.fetchQuery({
    ...dreamQuery(uuid),
    staleTime,
  });
  return selectDream(response);
};

export const useDream = (uuid?: string) =>
  useApiQuery<{ dream?: Dream }>(
    dreamKeys.detail(uuid),
    `/v1/dream/${uuid ?? ""}`,
  );
