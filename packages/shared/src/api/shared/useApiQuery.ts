import type { AxiosError } from "axios";
import axios from "axios";
import type {
  UseQueryResult,
  QueryKey,
  UseQueryOptions,
} from "@tanstack/react-query";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import useAuth from "../../hooks/useAuth";
import { axiosClient } from "../../client/axios.client";
import { JSON_HEADERS } from "../../constants/auth.constants";
import type { ApiResponse } from "../../types/api.types";

type ApiQueryOptions<T> = Omit<
  UseQueryOptions<ApiResponse<T>, AxiosError>,
  "queryKey" | "queryFn"
>;

function useApiQuery<T>(
  queryKey: QueryKey,
  endpoint: string,
  options: ApiQueryOptions<T> = {},
): UseQueryResult<ApiResponse<T>, AxiosError> {
  const { user } = useAuth();

  return useQuery<ApiResponse<T>, AxiosError>({
    queryKey,
    queryFn: () =>
      axiosClient
        .get<ApiResponse<T>>(endpoint, { headers: JSON_HEADERS })
        .then((response) => response.data),
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    enabled: Boolean(user),
    placeholderData: keepPreviousData,
    retry: (failureCount, error) =>
      !axios.isAxiosError(error) && failureCount < 3,
    ...options,
  });
}

export default useApiQuery;
