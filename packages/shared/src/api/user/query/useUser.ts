import type { User } from "../../../types/auth.types";
import useApiQuery from "../../shared/useApiQuery";

import { userKeys } from "../user.keys";

type HookParams = {
  uuid?: string;
  enabled?: boolean;
};

type UserResponse = { user: User };

export const useUser = ({ uuid, enabled }: HookParams) => {
  return useApiQuery<UserResponse>(
    userKeys.detail(uuid),
    `/v1/user/${uuid}`,
    enabled === undefined ? {} : { enabled },
  );
};
