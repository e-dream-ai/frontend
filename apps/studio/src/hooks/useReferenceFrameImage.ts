import { useCallback, useEffect, useRef, useState } from "react";
import type { FlowReferenceFrame } from "@infinidream/shared/types/flow.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import { useFlowStore } from "@/stores/flow.store";

export function useReferenceFrameImage(frame: FlowReferenceFrame | undefined) {
  const updateReferenceFrame = useFlowStore((s) => s.updateReferenceFrame);
  const [override, setOverride] = useState<{
    replaces: string;
    url: string;
  } | null>(null);
  const resolvedRef = useRef<string | undefined>(undefined);

  const { id, imageUrl, dreamUuid, isLoopFrame } = frame ?? {};
  const src =
    override !== null && override.replaces === imageUrl
      ? override.url
      : imageUrl;

  const refresh = useCallback(async () => {
    if (!dreamUuid || id === undefined || imageUrl === undefined) return;
    try {
      const headers = JSON_HEADERS;
      const { data } = await axiosClient.get(`/v1/dream/${dreamUuid}`, {
        headers,
      });
      const dream = data?.data?.dream;
      const freshUrl: string =
        dream?.video || dream?.original_video || dream?.thumbnail || "";
      if (!freshUrl) return;
      setOverride({ replaces: imageUrl, url: freshUrl });
      // The loop frame mirrors frame 0 and isn't a real store entry.
      if (!isLoopFrame) updateReferenceFrame(id, { imageUrl: freshUrl });
    } catch {
      // ignore
    }
  }, [dreamUuid, id, imageUrl, isLoopFrame, updateReferenceFrame]);

  useEffect(() => {
    if (!dreamUuid || imageUrl) return;
    if (resolvedRef.current === dreamUuid) return;
    resolvedRef.current = dreamUuid;
    void refresh();
  }, [dreamUuid, imageUrl, refresh]);

  return { src, onError: dreamUuid ? refresh : undefined };
}
