import { useQuery } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import { PAGINATION } from "@infinidream/shared/constants/pagination.constants";
import useAuth from "@infinidream/shared/hooks/useAuth";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import type { Report } from "@infinidream/shared/types/report.types";

export const REPORTS_QUERY_KEY = "getReports";

type QueryFunctionParams = {
  take: number;
  skip: number;
};

const getReports = ({ take, skip }: QueryFunctionParams) => {
  return async () =>
    axiosClient
      .get(`/v1/report`, {
        params: {
          take,
          skip,
        },
        headers: JSON_HEADERS,
      })
      .then((res) => res.data);
};

type HookParams = {
  page?: number;
};

export const useReports = ({ page = 0 }: HookParams) => {
  const take = PAGINATION.TAKE;
  const skip = page * take;
  const { user } = useAuth();
  return useQuery<ApiResponse<{ reports: Report[]; count: number }>, Error>({
    queryKey: [REPORTS_QUERY_KEY, page],
    queryFn: getReports({ take, skip }),
    enabled: Boolean(user),
  });
};
