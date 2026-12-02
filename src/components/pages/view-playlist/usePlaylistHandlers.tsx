import queryClient from "@infinidream/shared/api/query-client";
import type {
  UpdatePlaylistFormOutput,
  UpdatePlaylistFormValues,
} from "@/forms/playlist-edit-form";
import { playlistEditForm } from "@/forms/playlist-edit-form";
import { useUpdatePlaylist } from "@infinidream/shared/api/playlist/mutation/useUpdatePlaylist";
import { toast } from "react-toastify";
import type { SetStateAction } from "react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import type { UseFormReset } from "react-hook-form";
import { useUpdateThumbnailPlaylist } from "@/api/playlist/mutation/useUpdateThumbnailPlaylist";
import type { MultiMediaState } from "@/types/media.types";
import { TOAST_DEFAULT_CONFIG } from "@/constants/toast.constants";
import type {
  ItemOrder,
  SetItemOrder,
} from "@infinidream/shared/types/dnd.types";
import { getOrderedItemsPlaylistRequest } from "@/utils/playlist.util";
import { useOrderPlaylist } from "@infinidream/shared/api/playlist/mutation/useOrderPlaylist";
import { useDeletePlaylistItem } from "@infinidream/shared/api/playlist/mutation/useDeletePlaylistItem";
import { useDeletePlaylistKeyframe } from "@/api/playlist/mutation/useDeletePlaylistKeyframe";
import type {
  Playlist,
  PlaylistItem,
} from "@infinidream/shared/types/playlist.types";
import type { User } from "@infinidream/shared/types/auth.types";
import { useDeletePlaylist } from "@/api/playlist/mutation/useDeletePlaylist";
import router from "@/routes/router";
import {
  FULL_CREATE_ROUTES,
  ROUTES,
} from "@infinidream/shared/constants/routes.constants";
import useSocket from "@infinidream/shared/hooks/useSocket";
import { emitPlayPlaylist } from "@infinidream/shared/utils/socket.util";
import useAuth from "@infinidream/shared/hooks/useAuth";
import { isAdmin } from "@/utils/user.util";
import { playlistKeys } from "@infinidream/shared/api/playlist/playlist.keys";
import type { InfiniteData } from "@tanstack/react-query";
import type { PlaylistItemsPage } from "@infinidream/shared/api/playlist/query/usePlaylistItems";

type HookParams = {
  uuid?: string;
  playlist: Playlist | undefined;
  items: PlaylistItem[];
  thumbnail: MultiMediaState;
  isThumbnailRemoved: boolean;
  reset: UseFormReset<UpdatePlaylistFormValues>;
  setEditMode: (value: SetStateAction<boolean>) => void;
  onHideConfirmDeleteModal: () => void;
};

export const usePlaylistHandlers = ({
  uuid,
  playlist,
  items,
  thumbnail,
  isThumbnailRemoved,
  reset,
  setEditMode,
  onHideConfirmDeleteModal,
}: HookParams) => {
  const { t } = useTranslation();
  const { socket } = useSocket();
  const { user } = useAuth();

  const isUserAdmin = useMemo(() => isAdmin(user as User), [user]);

  const { mutate: mutatePlaylist, isPending: isLoadingPlaylistMutation } =
    useUpdatePlaylist();

  const {
    mutate: mutateThumbnailPlaylist,
    isPending: isLoadingThumbnailPlaylistMutation,
  } = useUpdateThumbnailPlaylist(playlist?.uuid);

  const orderPlaylistMutation = useOrderPlaylist(uuid, "optimistic");

  const { mutate: mutateDeletePlaylistItem } = useDeletePlaylistItem();
  const { mutate: mutateDeletePlaylistKeyframe } = useDeletePlaylistKeyframe();

  const { mutate: mutateDeletePlaylist, isPending: isLoadingDeletePlaylist } =
    useDeletePlaylist();

  const isLoading =
    isLoadingPlaylistMutation || isLoadingThumbnailPlaylistMutation;

  const handleEdit = (event: React.MouseEvent) => {
    event.preventDefault();
    setEditMode(true);
  };

  const handleMutatePlaylist = (data: UpdatePlaylistFormOutput) => {
    mutatePlaylist(playlistEditForm.toRequest(uuid!, data, isUserAdmin), {
      onSuccess: (response) => {
        if (response.success) {
          queryClient.setQueryData(playlistKeys.detail(uuid), response);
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

  const handleMutateThumbnailPlaylist = (data: UpdatePlaylistFormOutput) => {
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
    const cacheData = queryClient.getQueryData<InfiniteData<PlaylistItemsPage>>(
      playlistKeys.items(uuid),
    );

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

  const handleConfirmDeletePlaylist = () => {
    mutateDeletePlaylist(uuid!, {
      onSuccess: (response) => {
        if (response.success) {
          toast.success(
            `${t("page.view_playlist.playlist_deleted_successfully")}`,
          );
          onHideConfirmDeleteModal();
          void router.navigate(ROUTES.FEED);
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

    void router.navigate(
      `${FULL_CREATE_ROUTES.ADD_ITEM_TO_PLAYLIST}?${queryParams}`,
    );
  };

  const handleNavigateAddKeyframeToPlaylist = () => {
    const queryParams = new URLSearchParams({
      playlist: String(playlist?.uuid ?? ""),
      playlistName: String(playlist?.name ?? ""),
    }).toString();

    void router.navigate(
      `${FULL_CREATE_ROUTES.ADD_KEYFRAME_TO_PLAYLIST}?${queryParams}`,
    );
  };

  return {
    isLoading,
    isLoadingDeletePlaylist,
    handleEdit,
    handleMutatePlaylist,
    handleMutateThumbnailPlaylist,
    handleDeletePlaylistItem,
    handleDeleteKeyframe,
    handleOrderPlaylist,
    handleConfirmDeletePlaylist,
    handlePlayPlaylist,
    handleNavigateAddToPlaylist,
    handleNavigateAddKeyframeToPlaylist,
  };
};
