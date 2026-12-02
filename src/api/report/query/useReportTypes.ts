import { useQuery } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import useAuth from "@infinidream/shared/hooks/useAuth";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import type { ReportType } from "@infinidream/shared/types/report.types";

export const REPORTS_TYPES_QUERY_KEY = "getReportsTypes";

const getReportsTypes = () => {
  return async () =>
    axiosClient
      .get(`/v1/report/type`, {
        headers: JSON_HEADERS,
      })
      .then((res) => res.data);
};

export const useReportTypes = () => {
  const { user } = useAuth();
  return useQuery<ApiResponse<{ reportTypes: ReportType[] }>, Error>({
    queryKey: [REPORTS_TYPES_QUERY_KEY],
    queryFn: getReportsTypes(),
    enabled: Boolean(user),
  });
};
