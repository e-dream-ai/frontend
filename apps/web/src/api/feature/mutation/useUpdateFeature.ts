import { useMutation, useQueryClient } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import { ApiResponse } from "@infinidream/shared/types/api.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import { Feature } from "@/types/feature.types";
import { UpdateFeatureRequestValues } from "@/schemas/feature.schema";
import { FEATURES_QUERY_KEY } from "../query/useFeatures";

export const UPDATE_FEATURE_MUTATION_KEY = "updateFeature";

const updateFeature = () => {
  return async (values: UpdateFeatureRequestValues) => {
    return axiosClient
      .put(`/v1/feature`, values, {
        headers: JSON_HEADERS,
      })
      .then((res) => {
        return res.data;
      });
  };
};

export const useUpdateFeature = () => {
  const queryClient = useQueryClient();
  return useMutation<
    ApiResponse<{ feature: Feature }>,
    Error,
    UpdateFeatureRequestValues
  >({
    mutationFn: updateFeature(),
    mutationKey: [UPDATE_FEATURE_MUTATION_KEY],
    onSuccess: () => {
      // Invalidate and refetch the 'invites' query
      queryClient.invalidateQueries({ queryKey: [FEATURES_QUERY_KEY] });
    },
  });
};
