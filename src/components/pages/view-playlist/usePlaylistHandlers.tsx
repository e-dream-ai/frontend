import queryClient from "@infinidream/shared/api/query-client";
import { PLAYLIST_QUERY_KEY } from "@infinidream/shared/api/playlist/query/usePlaylist";
import { PLAYLIST_ITEMS_QUERY_KEY } from "@infinidream/shared/api/playlist/query/usePlaylistItems";
import { PLAYLIST_KEYFRAMES_QUERY_KEY } from "@infinidream/shared/api/playlist/query/usePlaylistKeyframes";
import { UpdatePlaylistFormValues } from "@infinidream/shared/schemas/update-playlist.schema";
import { useUpdatePlaylist } from "@infinidream/shared/api/playlist/mutation/useUpdatePlaylist";
import { toast } from "react-toastify";
import { SetStateAction, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { UseFormReset } from "react-hook-form";
import { useUpdateThumbnailPlaylist } from "@/api/playlist/mutation/useUpdateThumbnailPlaylist";
import { HandleChangeFile, MultiMediaState } from "@/types/media.types";
import { TOAST_DEFAULT_CONFIG } from "@/constants/toast.constants";
import { ItemOrder, SetItemOrder } from "@infinidream/shared/types/dnd.types";
import {
  formatPlaylistRequest,
  getOrderedItemsPlaylistRequest,
} from "@/utils/playlist.util";
import { useOrderPlaylist } from "@infinidream/shared/api/playlist/mutation/useOrderPlaylist";
import { useDeletePlaylistItem } from "@infinidream/shared/api/playlist/mutation/useDeletePlaylistItem";
import { useDeletePlaylistKeyframe } from "@/api/playlist/mutation/useDeletePlaylistKeyframe";
import {
  Playlist,
  PlaylistItem,
} from "@infinidream/shared/types/playlist.types";
import { User } from "@infinidream/shared/types/auth.types";
import { useDeletePlaylist } from "@/api/playlist/mutation/useDeletePlaylist";
import { useUploadDreamVideo } from "@/api/dream/hooks/useUploadDreamVideo";
import { useAddPlaylistItem } from "@infinidream/shared/api/playlist/mutation/useAddPlaylistItem";
import router from "@/routes/router";
import {
  FULL_CREATE_ROUTES,
  ROUTES,
} from "@infinidream/shared/constants/routes.constants";
import { FileState } from "@infinidream/shared/constants/file.constants";
import { getFileNameWithoutExtension } from "@infinidream/shared/utils/file-uploader.util";
import useSocket from "@infinidream/shared/hooks/useSocket";
import { emitPlayPlaylist } from "@infinidream/shared/utils/socket.util";
import { createAddFileHandler } from "@/utils/file.util";
import useAuth from "@infinidream/shared/hooks/useAuth";
import { isAdmin } from "@/utils/user.util";

type HookParams = {
  uuid?: string;
  playlist: Playlist | undefined;
  items: PlaylistItem[];
  thumbnail: MultiMediaState;
  isThumbnailRemoved: boolean;
  videos: FileState[];
  reset: UseFormReset<UpdatePlaylistFormValues>;
  setEditMode: (value: SetStateAction<boolean>) => void;
  setCurrentUploadFile: (value: SetStateAction<number>) => void;
  setVideos: (value: SetStateAction<FileState[]>) => void;
  setIsUploadingFiles: (value: SetStateAction<boolean>) => void;
  onHideConfirmDeleteModal: () => void;
};

export const usePlaylistHandlers = ({
  uuid,
  playlist,
  items,
  thumbnail,
  isThumbnailRemoved,
  videos,
  reset,
  setEditMode,
  setCurrentUploadFile,
  setVideos,
  setIsUploadingFiles,
  onHideConfirmDeleteModal,
}: HookParams) => {
  const { t } = useTranslation();
  const { socket } = useSocket();
  const { user } = useAuth();

  const isUserAdmin = useMemo(() => isAdmin(user as User), [user]);

  const { mutate: mutatePlaylist, isLoading: isLoadingPlaylistMutation } =
    useUpdatePlaylist();

  const {
    mutate: mutateThumbnailPlaylist,
    isLoading: isLoadingThumbnailPlaylistMutation,
  } = useUpdateThumbnailPlaylist(playlist?.uuid);

  const orderPlaylistMutation = useOrderPlaylist(uuid, "optimistic");

  const { mutate: mutateDeletePlaylistItem } = useDeletePlaylistItem();
  const { mutate: mutateDeletePlaylistKeyframe } = useDeletePlaylistKeyframe();

  const { mutate: mutateDeletePlaylist, isLoading: isLoadingDeletePlaylist } =
    useDeletePlaylist();

  const {
    isLoading: isUploadingSingleFile,
    uploadProgress,
    mutateAsync: uploadDreamVideoMutateAsync,
  } = useUploadDreamVideo({ navigateToDream: false });

  const addPlaylistItemMutation = useAddPlaylistItem();

  const isLoading =
    isLoadingPlaylistMutation ||
    isLoadingThumbnailPlaylistMutation ||
    isUploadingSingleFile;

  const handleEdit = (event: React.MouseEvent) => {
    event.preventDefault();
    setEditMode(true);
  };

  const handleMutatePlaylist = (data: UpdatePlaylistFormValues) => {
    mutatePlaylist(formatPlaylistRequest(uuid!, data, isUserAdmin), {
      onSuccess: (response) => {
        if (response.success) {
          queryClient.setQueryData([PLAYLIST_QUERY_KEY, uuid], response);
          reset({ name: response?.data?.playlist.name });
          toast.success(
            `${t("page.view_playlist.playlist_updated_successfully")}`,
          );
          setEditMode(false);
        } else {
          toast.error(
            `${t("page.view_playlist.error_updating_playlist")} ${
              response.message
            }`,
          );
        }
      },
      onError: () => {
        toast.error(t("page.view_playlist.error_updating_playlist"));
      },
    });
  };

  const handleMutateThumbnailPlaylist = (data: UpdatePlaylistFormValues) => {
    if (isThumbnailRemoved || thumbnail?.file) {
      mutateThumbnailPlaylist(
        { file: thumbnail?.file as Blob },
        {
          onSuccess: (response) => {
            if (response.success) {
              handleMutatePlaylist(data);
            } else {
              toast.error(
                `${t("page.view_playlist.error_updating_playlist")} ${
                  response.message
                }`,
              );
            }
          },
          onError: () => {
            toast.error(t("page.view_playlist.error_updating_playlist"));
          },
        },
      );
    } else {
      handleMutatePlaylist(data);
    }
  };

  const handleDeletePlaylistItem =
    (itemId: number) => (event: React.MouseEvent) => {
      event.stopPropagation();
      event.preventDefault();
      const toastId = toast.loading(
        t("page.view_playlist.deleting_playlist_item"),
      );

      mutateDeletePlaylistItem(
        { playlistUUID: playlist!.uuid, itemId },
        {
          onSuccess: (response) => {
            if (response.success) {
              queryClient.invalidateQueries([PLAYLIST_ITEMS_QUERY_KEY, uuid]);

              queryClient.invalidateQueries([PLAYLIST_QUERY_KEY, uuid]);

              toast.update(toastId, {
                render: t(
                  "page.view_playlist.playlist_item_deleted_successfully",
                ),
                type: "success",
                isLoading: false,
                ...TOAST_DEFAULT_CONFIG,
              });
            } else {
              toast.update(toastId, {
                render: `${t(
                  "page.view_playlist.error_deleting_playlist_item",
                )} ${response.message}`,
                type: "error",
                isLoading: false,
                ...TOAST_DEFAULT_CONFIG,
              });
            }
          },
          onError: () => {
            toast.update(toastId, {
              render: `${t("page.view_playlist.error_deleting_playlist_item")}`,
              type: "error",
              isLoading: false,
              ...TOAST_DEFAULT_CONFIG,
            });
          },
        },
      );
    };

  const handleDeleteKeyframe =
    (playlistKeyframeId: number) => (event: React.MouseEvent) => {
      event.stopPropagation();
      event.preventDefault();
      const toastId = toast.loading(
        t("page.view_playlist.deleting_playlist_keyframe"),
      );

      mutateDeletePlaylistKeyframe(
        {
          playlistUUID: playlist!.uuid,
          playlistKeyframeId: playlistKeyframeId,
        },
        {
          onSuccess: (response) => {
            if (response.success) {
              queryClient.invalidateQueries([
                PLAYLIST_KEYFRAMES_QUERY_KEY,
                uuid,
              ]);

              queryClient.invalidateQueries([PLAYLIST_QUERY_KEY, uuid]);

              toast.update(toastId, {
                render: t(
                  "page.view_playlist.playlist_keyframe_deleted_successfully",
                ),
                type: "success",
                isLoading: false,
                ...TOAST_DEFAULT_CONFIG,
              });
            } else {
              toast.update(toastId, {
                render: `${t(
                  "page.view_playlist.error_deleting_playlist_keyframe",
                )} ${response.message}`,
                type: "error",
                isLoading: false,
                ...TOAST_DEFAULT_CONFIG,
              });
            }
          },
          onError: () => {
            toast.update(toastId, {
              render: `${t(
                "page.view_playlist.error_deleting_playlist_keyframe",
              )}`,
              type: "error",
              isLoading: false,
              ...TOAST_DEFAULT_CONFIG,
            });
          },
        },
      );
    };

  const handleOrderPlaylist = async (dropItem: SetItemOrder) => {
    const cacheData = queryClient.getQueryData<{
      pages: Array<{
        data?: { items: PlaylistItem[]; totalCount: number };
      }>;
      pageParams: unknown[];
    }>([PLAYLIST_ITEMS_QUERY_KEY, uuid]);

    const currentItems =
      cacheData?.pages
        .flatMap((page) => page.data?.items ?? [])
        .sort((a, b) => a.order - b.order) ?? items;

    /**
     * Validate new index value
     */
    if (dropItem.newIndex < 0) {
      dropItem.newIndex = 0;
    } else if (dropItem.newIndex > currentItems.length - 1) {
      dropItem.newIndex = currentItems.length - 1;
    }

    const requestPlaylistItems: ItemOrder[] = getOrderedItemsPlaylistRequest({
      items: currentItems.map(
        (i) => ({ id: i.id, order: i.order }) as ItemOrder,
      ),
      dropItem,
    });

    const toastId = toast.loading(
      t("page.view_playlist.ordering_playlist_items"),
    );

    try {
      await orderPlaylistMutation.mutateAsync({
        uuid: playlist!.uuid,
        values: {
          order: requestPlaylistItems,
        },
        mode: "optimistic",
      });

      toast.update(toastId, {
        render: t("page.view_playlist.playlist_items_ordered_successfully"),
        type: "success",
        isLoading: false,
        ...TOAST_DEFAULT_CONFIG,
      });
    } catch {
      toast.update(toastId, {
        render: `${t("page.view_playlist.error_ordering_playlist_items")}`,
        type: "error",
        isLoading: false,
        ...TOAST_DEFAULT_CONFIG,
      });
    }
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

  const handleUploadVideos = async () => {
    const playlistDreamItemsNames = playlist?.items
      ?.filter((item) => Boolean(item?.dreamItem?.name))
      ?.map((item) => item.dreamItem!.name);

    for (let i = 0; i < videos.length; i++) {
      setCurrentUploadFile(i);

      const fileName = getFileNameWithoutExtension(videos[i]?.fileBlob);

      if (playlistDreamItemsNames?.includes(fileName)) {
        toast.warning(
          `"${fileName}" ${t("page.view_playlist.dream_already_exists")}`,
        );
        continue;
      }

      const createdDream = await uploadDreamVideoMutateAsync({
        file: videos[i]?.fileBlob,
      });
      setVideoUploaded(i);
      if (createdDream) {
        await addPlaylistItemMutation.mutateAsync({
          playlistUUID: playlist!.uuid,
          values: {
            type: "dream",
            uuid: createdDream.uuid,
          },
        });
      }
    }
    setIsUploadingFiles(false);
  };

  const handleDeleteVideo = (index: number) => () =>
    setVideos((videos) => videos.filter((_, i) => i !== index));

  const handleConfirmDeletePlaylist = () => {
    mutateDeletePlaylist(uuid!, {
      onSuccess: (response) => {
        if (response.success) {
          toast.success(
            `${t("page.view_playlist.playlist_deleted_successfully")}`,
          );
          onHideConfirmDeleteModal();
          router.navigate(ROUTES.FEED);
        } else {
          toast.error(
            `${t("page.view_playlist.error_deleting_playlist")} ${
              response.message
            }`,
          );
        }
      },
      onError: () => {
        toast.error(t("page.view_playlist.error_deleting_playlist"));
      },
    });
  };

  const handlePlayPlaylist = () => {
    emitPlayPlaylist(socket, playlist);
  };

  const handleNavigateAddToPlaylist = () => {
    const queryParams = new URLSearchParams({
      playlist: String(playlist?.uuid ?? ""),
      playlistName: String(playlist?.name ?? ""),
    }).toString();

    router.navigate(
      `${FULL_CREATE_ROUTES.ADD_ITEM_TO_PLAYLIST}?${queryParams}`,
    );
  };

  const handleNavigateAddKeyframeToPlaylist = () => {
    const queryParams = new URLSearchParams({
      playlist: String(playlist?.uuid ?? ""),
      playlistName: String(playlist?.name ?? ""),
    }).toString();

    router.navigate(
      `${FULL_CREATE_ROUTES.ADD_KEYFRAME_TO_PLAYLIST}?${queryParams}`,
    );
  };

  return {
    isLoading,
    uploadProgress,
    isLoadingDeletePlaylist,
    handleEdit,
    handleMutatePlaylist,
    handleMutateThumbnailPlaylist,
    handleDeletePlaylistItem,
    handleDeleteKeyframe,
    handleOrderPlaylist,
    handleFileUploaderChange,
    handleUploadVideos,
    handleDeleteVideo,
    handleConfirmDeletePlaylist,
    handlePlayPlaylist,
    handleNavigateAddToPlaylist,
    handleNavigateAddKeyframeToPlaylist,
  };
};
