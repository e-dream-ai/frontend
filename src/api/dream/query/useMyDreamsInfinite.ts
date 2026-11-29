import { useInfiniteQuery } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import { PAGINATION } from "@infinidream/shared/constants/pagination.constants";
import useAuth from "@infinidream/shared/hooks/useAuth";
import { ApiResponse } from "@infinidream/shared/types/api.types";
import { Dream } from "@infinidream/shared/types/dream.types";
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

  return useInfiniteQuery<
    ApiResponse<{ dreams: Dream[]; count: number }>,
    Error
  >(
    [MY_DREAMS_QUERY_KEY, "infinite", search, mediaType, userUUID],
    ({ pageParam = 0 }) =>
      getMyDreams({
        take,
        skip: pageParam * take,
        search: search?.trim() || undefined,
        mediaType,
        userUUID,
      })(),
    {
      enabled: Boolean(user),
      getNextPageParam: (lastPage, allPages) => {
        const totalItems = lastPage.data?.count ?? 0;
        const currentItemCount = allPages.reduce(
          (total, page) => total + (page?.data?.dreams?.length ?? 0),
          0,
        );
        return currentItemCount < totalItems ? allPages.length : undefined;
      },
    },
  );
};
