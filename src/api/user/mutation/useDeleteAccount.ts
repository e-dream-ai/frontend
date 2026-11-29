import { useMutation } from "@tanstack/react-query";
import { axiosClient } from "@infinidream/shared/client/axios.client";

export const DELETE_ACCOUNT_MUTATION_KEY = "deleteAccount";

export const DELETE_ACCOUNT_CONFIRMATION = "DELETE";

const deleteAccount = async (): Promise<void> => {
  await axiosClient.delete<void>("/v1/user/me", {
    data: { confirmation: DELETE_ACCOUNT_CONFIRMATION },
  });
};

export const useDeleteAccount = () =>
  useMutation<void, Error>({
    mutationFn: deleteAccount,
    mutationKey: [DELETE_ACCOUNT_MUTATION_KEY],
    retry: false,
  });
