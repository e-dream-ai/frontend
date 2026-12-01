import { useMutation, useQueryClient } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import { ApiResponse } from "@infinidream/shared/types/api.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import { Invite } from "@infinidream/shared/types/invite.types";
import { INVITES_QUERY_KEY } from "../query/useInvites";

type MutateFunctionParams = {
  id: number;
};

export const INVALIDATE_INVITE_MUTATION_KEY = "invalidateInvite";

const invalidateInvite = ({ id }: MutateFunctionParams) => {
  return async () => {
    return axiosClient
      .put(`/v1/invite/${id ?? ""}/invalidate`, undefined, {
        headers: JSON_HEADERS,
      })
      .then((res) => {
        return res.data;
      });
  };
};

export const useInvalidateInvite = (id: number) => {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<{ invite: Invite }>, Error>({
    mutationFn: invalidateInvite({ id }),
    mutationKey: [INVALIDATE_INVITE_MUTATION_KEY],
    onSuccess: () => {
      // Invalidate and refetch the 'invites' query
      queryClient.invalidateQueries({ queryKey: [INVITES_QUERY_KEY] });
    },
  });
};
