import { axiosClient } from "../../../client/axios.client";
import { JSON_HEADERS } from "../../../constants/auth.constants";
import { PAGINATION } from "../../../constants/pagination.constants";
import type { ApiResponse } from "../../../types/api.types";

export type PlaylistPageOrder = "asc" | "desc";

export type PlaylistPagesParams = {
  uuid?: string;
  search?: string;
  order?: PlaylistPageOrder;
};

type FetchPlaylistPageParams = {
  segment: "items" | "keyframes";
  fallbackMessage: string;
  uuid: string;
  page: number;
  search: string;
  order: PlaylistPageOrder;
  signal?: AbortSignal;
};

export const playlistPagesKey = (
  baseKey: string,
  uuid: string | undefined,
  search: string,
  order: PlaylistPageOrder,
) =>
  search || order !== "asc"
    ? [baseKey, uuid, { search, order }]
    : [baseKey, uuid];

export const fetchPlaylistPage = async <TData>({
  segment,
  fallbackMessage,
  uuid,
  page,
  search,
  order,
  signal,
}: FetchPlaylistPageParams): Promise<ApiResponse<TData>> => {
  const res = await axiosClient.get<ApiResponse<TData>>(
    `/v1/playlist/${uuid}/${segment}`,
    {
      params: {
        take: PAGINATION.TAKE,
        skip: page * PAGINATION.TAKE,
        search: search || undefined,
        order,
      },
      signal,
      headers: JSON_HEADERS,
    },
  );
  if (!res.data.success || !res.data.data) {
    throw new Error(res.data.message || fallbackMessage);
  }
  return res.data;
};
