import { useEffect, useRef } from "react";
import { useQueries } from "@tanstack/react-query";
import {
  dreamQuery,
  selectDream,
} from "@infinidream/shared/api/dream/query/useDream";
import type { Dream } from "@infinidream/shared/types/dream.types";

type PollOptions = {
  refetchInterval: number;
  refetchIntervalInBackground?: boolean;
  refetchOnWindowFocus?: boolean;
  staleTime?: number;
};

export const useDreamReconcile = (
  uuids: string[],
  pollOptions: PollOptions,
  onDream: (uuid: string, dream: Dream) => void,
) => {
  const results = useQueries({
    queries: uuids.map((uuid) => ({
      ...dreamQuery(uuid),
      select: selectDream,
      ...pollOptions,
    })),
  });
  const handledAt = useRef(new Map<string, number>());

  useEffect(() => {
    results.forEach(({ data, dataUpdatedAt }, index) => {
      const uuid = uuids[index];
      if (!data || handledAt.current.get(uuid) === dataUpdatedAt) return;
      handledAt.current.set(uuid, dataUpdatedAt);
      onDream(uuid, data);
    });
  });
};
