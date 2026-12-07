import {
  nextPageByCount,
  usePagedInfiniteQuery,
} from "@infinidream/shared/api/shared/pagination";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import { PAGINATION } from "@infinidream/shared/constants/pagination.constants";
import useAuth from "@infinidream/shared/hooks/useAuth";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { Dream } from "@infinidream/shared/types/dream.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import { MY_DREAMS_QUERY_KEY } from "@infinidream/shared/api/dream/dream.keys";

type QueryFunctionParams = {
  take: number;
  skip: number;
  search?: string;
  mediaType?: "image" | "video";
  userUUID?: string;
};

const getMyDreams = ({
  take,
  skip,
  search,
  mediaType,
  userUUID,
}: QueryFunctionParams) => {
  return async () =>
    axiosClient
      .get(`/v1/dream/my-dreams`, {
        params: {
          take,
          skip,
          search,
          mediaType,
          userUUID,
        },
        headers: JSON_HEADERS,
      })
      .then((res) => res.data);
};

type HookParams = {
  search?: string;
  mediaType?: "image" | "video";
  userUUID?: string;
};

export const useMyDreamsInfinite = ({
  search,
  mediaType,
  userUUID,
}: HookParams = {}) => {
  const { user } = useAuth();
  const take = PAGINATION.TAKE;

  return usePagedInfiniteQuery<
    ApiResponse<{ dreams: Dream[]; count: number }>,
    Error
  >({
    queryKey: [MY_DREAMS_QUERY_KEY, "infinite", search, mediaType, userUUID],
    queryFn: ({ pageParam }) =>
      getMyDreams({
        take,
        skip: pageParam * take,
        search: search?.trim() || undefined,
        mediaType,
        userUUID,
      })(),
    enabled: Boolean(user),
    getNextPageParam: nextPageByCount<
      ApiResponse<{ dreams: Dream[]; count: number }>
    >(
      (page) => page.data?.dreams?.length ?? 0,
      (page) => page.data?.count ?? 0,
    ),
  });
};
