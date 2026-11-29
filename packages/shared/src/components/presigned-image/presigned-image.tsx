import React from "react";
import { useQuery } from "@tanstack/react-query";
import { axiosClient } from "../../client/axios.client";
import { useImage } from "../../hooks/useImage";
import type { ResizeOptions } from "../../types/image.types";

const fetchThumbnailUrl = (dreamUuid: string, mediaType: string) =>
  axiosClient
    .get<{ data?: { url?: string } }>(`/v1/dream/${dreamUuid}/${mediaType}`)
    .then((res) => res.data.data?.url);

interface PresignedImageProps extends React.ComponentProps<"img"> {
  dreamUuid: string;
  mediaType?: "thumbnail" | "video";
  resizeOptions?: ResizeOptions;
}

export const PresignedImage = ({
  dreamUuid,
  mediaType = "thumbnail",
  resizeOptions,
  ...imgProps
}: PresignedImageProps) => {
  const { data: presignedUrl } = useQuery({
    queryKey: ["dream-thumbnail", dreamUuid, mediaType],
    queryFn: () => fetchThumbnailUrl(dreamUuid, mediaType),
    staleTime: Infinity,
  });

  const imageUrl = useImage(presignedUrl, resizeOptions);

  if (!imageUrl) return null;
  return <img src={imageUrl} {...imgProps} />;
};
