import { useMutation } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import type { UpdateReportRequestValues } from "@/schemas/update-report.schema";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { Report } from "@infinidream/shared/types/report.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import queryClient from "@infinidream/shared/api/query-client";
import { REPORTS_QUERY_KEY } from "../query/useReports";

export const UPDATE_REPORT_MUTATION_KEY = "updateReport";

const updateReport = () => {
  return async (data: UpdateReportRequestValues) => {
    const { uuid, values } = data;
    return axiosClient
      .put(`/v1/report/${uuid}`, values, {
        headers: JSON_HEADERS,
      })
      .then((res) => {
        return res.data;
      });
  };
};

export const useUpdateReport = () => {
  return useMutation<
    ApiResponse<{ report: Report }>,
    Error,
    UpdateReportRequestValues
  >({
    mutationFn: updateReport(),
    mutationKey: [UPDATE_REPORT_MUTATION_KEY],
    onSuccess: () => {
      // Invalidate and refetch the 'reports' query
      void queryClient.invalidateQueries({ queryKey: [REPORTS_QUERY_KEY] });
    },
  });
};
