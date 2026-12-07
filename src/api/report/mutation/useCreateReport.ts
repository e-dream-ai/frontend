import { useMutation } from "@tanstack/react-query";
import {
  ContentType,
  getRequestHeaders,
} from "@infinidream/shared/constants/auth.constants";
import type { CreateReportFormRequest } from "@/schemas/create-report.schema";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import type { Report } from "@infinidream/shared/types/report.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";

export const CREATE_REPORT_MUTATION_KEY = "createReport";

const createReport = () => {
  return async (params: CreateReportFormRequest) => {
    return axiosClient
      .post(`/v1/report`, params, {
        headers: getRequestHeaders({
          contentType: ContentType.none,
        }),
      })
      .then((res) => {
        return res.data;
      });
  };
};

export const useCreateReport = () => {
  return useMutation<
    ApiResponse<{ report: Report }>,
    Error,
    CreateReportFormRequest
  >({ mutationFn: createReport(), mutationKey: [CREATE_REPORT_MUTATION_KEY] });
};
