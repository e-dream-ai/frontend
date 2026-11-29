import { NSFW } from "@/constants/select.constants";
import queryClient from "@infinidream/shared/api/query-client";
import {
  UpdatePlaylistFormValues,
  UpdateVideoPlaylistFormValues,
} from "@infinidream/shared/schemas/update-playlist.schema";
import { useUpdatePlaylist } from "@infinidream/shared/api/playlist/mutation/useUpdatePlaylist";
import { toast } from "react-toastify";
import { SetStateAction, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { UseFormReset, UseFormSetValue } from "react-hook-form";
import { HandleChangeFile } from "@/types/media.types";
import { Playlist } from "@infinidream/shared/types/playlist.types";
import {
  generateDreamVideoFormRequest,
  useUploadDreamVideo,
} from "@/api/dream/hooks/useUploadDreamVideo";
import { useAddPlaylistItem } from "@infinidream/shared/api/playlist/mutation/useAddPlaylistItem";
import router from "@/routes/router";
import { ROUTES } from "@infinidream/shared/constants/routes.constants";
import { FileState } from "@infinidream/shared/constants/file.constants";
import { getFileNameWithoutExtension } from "@infinidream/shared/utils/file-uploader.util";
import { createAddFileHandler } from "@/utils/file.util";
import { CreateDreamFormValues } from "@/schemas/dream.schema";
import useAuth from "@infinidream/shared/hooks/useAuth";
import { isAdmin } from "@/utils/user.util";
import { User } from "@infinidream/shared/types/auth.types";
import { playlistKeys } from "@infinidream/shared/api/playlist/playlist.keys";

type HookParams = {
  playlistUUID?: string;
  playlists?: Playlist[];
  playlist?: Playlist;
  videos: FileState[];
  reset: UseFormReset<UpdateVideoPlaylistFormValues>;
  setValue: UseFormSetValue<UpdateVideoPlaylistFormValues>;
  setPlaylist: (value: SetStateAction<Playlist | undefined>) => void;
  setCurrentUploadFile: (value: SetStateAction<number>) => void;
  setVideos: (value: SetStateAction<FileState[]>) => void;
  setIsUploadingFiles: (value: SetStateAction<boolean>) => void;
};

export const usePlaylistHandlers = ({
  playlistUUID,
  playlists,
  playlist,
  videos,
  reset,
  setValue,
  setPlaylist,
  setCurrentUploadFile,
  setVideos,
  setIsUploadingFiles,
}: HookParams) => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const isUserAdmin = useMemo(() => isAdmin(user as User), [user]);

  const { mutate: mutatePlaylist, isPending: isLoadingPlaylistMutation } =
    useUpdatePlaylist();

  const {
    isLoading: isUploadingSingleFile,
    uploadProgress,
    mutateAsync: uploadDreamVideoMutateAsync,
  } = useUploadDreamVideo({ navigateToDream: false });

  const addPlaylistItemMutation = useAddPlaylistItem();

  const isLoading = isLoadingPlaylistMutation || isUploadingSingleFile;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handlePlaylistSelectChange = (newValue: any) => {
    setValue("playlist", newValue);

    const foundPlaylist = playlists?.find((p) => p.uuid === newValue?.value);

    if (foundPlaylist) {
      setPlaylist(foundPlaylist);
    }
  };

  const handleMutatePlaylist = (data: UpdatePlaylistFormValues) => {
    mutatePlaylist(
      {
        uuid: playlist!.uuid,
        values: {
          name: data.name,
          featureRank: data?.featureRank,
          displayedOwner: data?.displayedOwner?.value,
          nsfw: data?.nsfw.value === NSFW.TRUE,
        },
      },
      {
        onSuccess: (response) => {
          if (response.success) {
            queryClient.setQueryData(
              playlistKeys.detail(playlistUUID),
              response,
            );
            reset({ playlist: undefined });
            toast.success(
              `${t(
                "components.update_playlist.playlist_updated_successfully",
              )}`,
            );
          } else {
            toast.error(
              `${t("components.update_playlist.error_updating_playlist")} ${
                response.message
              }`,
            );
          }
        },
        onError: () => {
          toast.error(t("components.update_playlist.error_updating_playlist"));
        },
      },
    );
  };

  const setVideoUploaded = (index: number) => {
    setVideos((videos) =>
      videos.map((v, i) => ({
        ...v,
        uploaded: i === index ? true : v.uploaded,
      })),
    );
  };

  const handleFileUploaderChange: HandleChangeFile = createAddFileHandler({
    setFiles: setVideos,
  });

  const handleUploadVideos = async (data: CreateDreamFormValues) => {
    const playlistDreamItemsNames = playlist?.items
      ?.filter((item) => Boolean(item?.dreamItem?.name))
      ?.map((item) => item.dreamItem!.name);

    for (let i = 0; i < videos.length; i++) {
      setCurrentUploadFile(i);

      const fileName = getFileNameWithoutExtension(videos[i]?.fileBlob);

      if (playlistDreamItemsNames?.includes(fileName)) {
        toast.warning(
          `"${fileName}" ${t(
            "components.update_playlist.dream_already_exists",
          )}`,
        );
        continue;
      }

      const createdDream = await uploadDreamVideoMutateAsync(
        generateDreamVideoFormRequest(data, videos[i]?.fileBlob, isUserAdmin),
      );
      setVideoUploaded(i);
      if (createdDream) {
        await addPlaylistItemMutation.mutateAsync({
          playlistUUID: playlistUUID!,
          values: {
            type: "dream",
            uuid: createdDream.uuid,
          },
        });
      }
    }

    /**
     * Reset playlist query
     */
    await queryClient.resetQueries({
      queryKey: playlistKeys.detail(playlistUUID),
    });

    router.navigate(`${ROUTES.VIEW_PLAYLIST}/${playlistUUID}`);
    setIsUploadingFiles(false);
  };

  const handleDeleteVideo = (index: number) => () =>
    setVideos((videos) => videos.filter((_, i) => i !== index));

  return {
    isLoading,
    uploadProgress,
    handlePlaylistSelectChange,
    handleMutatePlaylist,
    handleFileUploaderChange,
    handleUploadVideos,
    handleDeleteVideo,
  };
};
