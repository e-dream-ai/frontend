import { useInfiniteQuery } from "@tanstack/react-query";
import { JSON_HEADERS } from "../../../constants/auth.constants";
import useAuth from "../../../hooks/useAuth";
import type { ApiResponse } from "../../../types/api.types";
import type { Dream } from "../../../types/dream.types";
import { DreamMediaType } from "../../../types/dream.types";
import { axiosClient } from "../../../client/axios.client";
import { nextPageByCount } from "../../shared/pagination";

export const MY_IMAGE_DREAMS_QUERY_KEY = "getMyImageDreams";

type MyImageDreamsPage = ApiResponse<{ dreams: Dream[]; count: number }>;

const TAKE = 50;

const fetchPage = (skip: number, search?: string) =>
  axiosClient
    .get<MyImageDreamsPage>("/v1/dream/my-dreams", {
      params: {
        take: TAKE,
        skip,
        mediaType: DreamMediaType.IMAGE,
        ...(search && { search }),
      },
      headers: JSON_HEADERS,
    })
    .then((res) => res.data);

export const useMyImageDreams = (search?: string) => {
  const { user } = useAuth();
  return useInfiniteQuery<MyImageDreamsPage, Error>(
    [MY_IMAGE_DREAMS_QUERY_KEY, search],
    ({ pageParam = 0 }) => fetchPage(pageParam * TAKE, search),
    {
      enabled: Boolean(user),
      staleTime: 30_000,
      getNextPageParam: nextPageByCount<MyImageDreamsPage>(
        (page) => page.data?.dreams?.length ?? 0,
        (page) => page.data?.count ?? 0,
      ),
    },
  );
};
