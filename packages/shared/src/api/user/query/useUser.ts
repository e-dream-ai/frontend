import type { User } from "../../../types/auth.types";
import useApiQuery from "../../shared/useApiQuery";

export const USER_QUERY_KEY = "getUser";

type HookParams = {
  uuid?: string;
  enabled?: boolean;
};

type UserResponse = { user: User };

export const useUser = ({ uuid, enabled }: HookParams) => {
  return useApiQuery<UserResponse>(
    [USER_QUERY_KEY, uuid],
    `/v1/user/${uuid}`,
    enabled === undefined ? {} : { enabled },
  );
};
