import type { Vote } from "@/types/vote.types";
import useApiQuery from "@infinidream/shared/api/shared/useApiQuery";

export const DREAM_VOTE_QUERY_KEY = "getDreamVote";

type VoteResponse = { vote: Vote };

export const useDreamVote = (uuid?: string) =>
  useApiQuery<VoteResponse>(
    [DREAM_VOTE_QUERY_KEY, { uuid }],
    `/v1/dream/${uuid ?? ""}/vote`,
  );
