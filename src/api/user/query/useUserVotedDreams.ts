import { useQuery } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import { PAGINATION } from "@infinidream/shared/constants/pagination.constants";
import useAuth from "@infinidream/shared/hooks/useAuth";
import { ApiResponse } from "@infinidream/shared/types/api.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import { Dream } from "@infinidream/shared/types/dream.types";
import { VoteType } from "@/types/vote.types";

export const USER_VOTED_DREAMS_QUERY_KEY = "getUserVotedDreams";

type QueryFunctionParams = {
  take: number;
  skip: number;
  userUUID?: string;
  type?: VoteType;
};

const getUserVotedDreams = ({
  take,
  skip,
  userUUID,
  type,
}: QueryFunctionParams) => {
  return async () =>
    axiosClient
      .get(`/v1/user/${userUUID}/votes`, {
        params: {
          take,
          skip,
          type,
        },
        headers: JSON_HEADERS,
      })
      .then((res) => res.data);
};

type HookParams = {
  page?: number;
  userUUID?: string;
  type?: VoteType;
};

export const useUserVotedDreams = ({
  page = 0,
  userUUID,
  type,
}: HookParams) => {
  const { user } = useAuth();
  const take = PAGINATION.TAKE;
  const skip = page * take;

  return useQuery<ApiResponse<{ dreams: Dream[]; count: number }>, Error>(
    [USER_VOTED_DREAMS_QUERY_KEY, page, type],
    getUserVotedDreams({ take, skip, userUUID, type }),
    {
      enabled: Boolean(user),
    },
  );
};
