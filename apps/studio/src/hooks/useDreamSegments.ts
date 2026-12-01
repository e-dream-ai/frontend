import type { DreamQueryOptions } from "@infinidream/shared/api/dream/query/useDream";
import { useMemo } from "react";
import { useQueries } from "@tanstack/react-query";
import type { CrossfadeSegment } from "../components/crossfade-video";
import { dreamsToSegments } from "../utils/dream-segments";
import { dreamQuery } from "@infinidream/shared/api/dream/query/useDream";
import { selectDream } from "@infinidream/shared/api/dream/query/useDream";

const POLL_INTERVAL_MS = 3000;

/**
 * Resolves dream UUIDs into playable preview segments, polling each dream
 * until its video lands. Dreams whose media is not ready yet are dropped, so
 * the returned list is shorter than `uuids` while renders are still landing —
 * callers that need to address a specific dream must look it up by `key`
 * rather than by position in the input.
 *
 * Shared by the flow preview and the action studio's results preview.
 */
export function useDreamSegments(uuids: readonly string[]): CrossfadeSegment[] {
  const dreamQueries = useQueries({
    queries: uuids.map(
      (uuid): DreamQueryOptions => ({
        ...dreamQuery(uuid),
        select: selectDream,
        staleTime: Infinity,
        refetchInterval: (query) =>
          query.state.data?.data?.dream?.video ? false : POLL_INTERVAL_MS,
        refetchIntervalInBackground: false,
      }),
    ),
  });

  const segments = dreamsToSegments(
    uuids,
    dreamQueries.map((q) => q.data),
  );

  const signature = JSON.stringify(segments);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- keyed on signature, not the churning array identity
  return useMemo(() => segments, [signature]);
}
