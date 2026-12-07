import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import {
  generateDreamVideoFormRequest,
  useUploadDreamVideo,
} from "@/api/dream/hooks/useUploadDreamVideo";
import { useAddPlaylistItem } from "@infinidream/shared/api/playlist/mutation/useAddPlaylistItem";
import type { FileState } from "@infinidream/shared/constants/file.constants";
import useAuth from "@infinidream/shared/hooks/useAuth";
import type { User } from "@infinidream/shared/types/auth.types";
import type { PlaylistItem } from "@infinidream/shared/types/playlist.types";
import { getFileNameWithoutExtension } from "@infinidream/shared/utils/file-uploader.util";
import type { CreateDreamFormOutput } from "@/schemas/dream.schema";
import type { HandleChangeFile } from "@/types/media.types";
import { createAddFileHandler } from "@/utils/file.util";
import { isAdmin } from "@/utils/user.util";

type UploadToPlaylistParams = {
  playlistUUID: string;
  dreamValues: CreateDreamFormOutput;
  existingItems?: PlaylistItem[];
};

export const usePlaylistVideoUpload = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [videos, setVideos] = useState<FileState[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [currentUploadFile, setCurrentUploadFile] = useState(0);
  const {
    isLoading: isUploadingFile,
    uploadProgress,
    mutateAsync: uploadDreamVideo,
  } = useUploadDreamVideo({ navigateToDream: false });
  const { mutateAsync: addPlaylistItem } = useAddPlaylistItem();

  const totalVideos = videos.length;
  const totalUploadedVideos = videos.filter((video) => video.uploaded).length;
  const totalUploadedVideosPercentage = Math.round(
    (totalUploadedVideos / (totalVideos || 1)) * 100,
  );

  const addVideos: HandleChangeFile = createAddFileHandler({
    setFiles: setVideos,
  });

  const removeVideo = (index: number) => () =>
    setVideos((current) => current.filter((_, i) => i !== index));

  const markUploaded = (index: number) =>
    setVideos((current) =>
      current.map((video, i) =>
        i === index ? { ...video, uploaded: true } : video,
      ),
    );

  const uploadTo = async ({
    playlistUUID,
    dreamValues,
    existingItems = [],
  }: UploadToPlaylistParams) => {
    const existingDreamNames = new Set(
      existingItems.map((item) => item.dreamItem?.name).filter(Boolean),
    );
    const isUserAdmin = isAdmin(user as User);

    setIsUploading(true);
    try {
      for (const [index, video] of videos.entries()) {
        setCurrentUploadFile(index);

        const fileName = getFileNameWithoutExtension(video.fileBlob);
        if (existingDreamNames.has(fileName)) {
          toast.warning(
            `"${fileName}" ${t(
              "components.update_playlist.dream_already_exists",
            )}`,
          );
          continue;
        }

        const createdDream = await uploadDreamVideo(
          generateDreamVideoFormRequest(
            dreamValues,
            video.fileBlob,
            isUserAdmin,
          ),
        );
        markUploaded(index);
        if (createdDream) {
          await addPlaylistItem({
            playlistUUID,
            values: { type: "dream", uuid: createdDream.uuid },
          });
        }
      }
    } finally {
      setIsUploading(false);
    }
  };

  return {
    videos,
    isUploading,
    isUploadingFile,
    progress: {
      totalVideos,
      totalUploadedVideos,
      totalUploadedVideosPercentage,
      currentUploadFile,
      uploadProgress,
    },
    addVideos,
    removeVideo,
    uploadTo,
  };
};
