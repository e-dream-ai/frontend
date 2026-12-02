import { DreamProgressOverlay } from "@infinidream/shared/components/dream-progress/dream-progress";
import { PlaylistProgressOverlay } from "@infinidream/shared/components/dream-progress/playlist-progress";
import type { PlaylistProgress as PlaylistProgressData } from "@infinidream/shared/types/job-progress.types";
import { DND_ACTIONS, DND_METADATA } from "@/constants/dnd.constants";
import { ROUTES } from "@infinidream/shared/constants/routes.constants";
import type { MouseEventHandler } from "react";
import { useMemo, useCallback, useEffect, useRef, useState, memo } from "react";
import { useTranslation } from "react-i18next";
import type { SetItemOrder } from "@infinidream/shared/types/dnd.types";
import type { Dream } from "@infinidream/shared/types/dream.types";
import {
  DreamMediaType,
  DreamStatusType,
} from "@infinidream/shared/types/dream.types";
import type { Playlist } from "@infinidream/shared/types/playlist.types";
import type { Sizes } from "@infinidream/shared/types/sizes.types";
import { Button } from "@infinidream/shared/components/button/button";
import { Column, Row } from "@infinidream/shared/components/row/row";
import {
  HighlightBorder,
  ItemCardAnchor,
  ItemTitleText,
  PlayButton,
  ReorderActionButton,
  ReorderActions,
  ReorderActionsWrap,
  StatusBadge,
  StatusPlaceholderIcon,
  StyledItemCard,
  StyledItemCardSkeleton,
  ThumbnailGrid,
  ThumbnailGridItem,
  ThumbnailPlaceholder,
  UsernameText,
} from "./item-card.styled";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/free-solid-svg-icons";
import {
  faAnglesDown,
  faAnglesUp,
  faChevronDown,
  faChevronUp,
  faCloudArrowUp,
  faEllipsis,
  faExclamationCircle,
  faFilm,
  faImage,
  faListUl,
  faPenToSquare,
  faPhotoFilm,
  faPlay,
  faWandMagicSparkles,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { getUserName } from "@/utils/user.util";
import { useTheme } from "styled-components";
import { Avatar } from "@infinidream/shared/components/avatar/avatar";
import {
  emitPlayDream,
  emitPlayPlaylist,
} from "@infinidream/shared/utils/socket.util";
import useSocket from "@infinidream/shared/hooks/useSocket";
import { useDesktopPresence } from "@infinidream/shared/hooks/useDesktopPresence";
import { useImage } from "@infinidream/shared/hooks/useImage";
import { useItemCardListState } from "../item-card-list/item-card-list";
import type { HighlightPosition } from "@/types/item-card.types";
import type { Keyframe } from "@infinidream/shared/types/keyframe.types";
import type { VirtualPlaylist } from "@/types/feed.types";
import Text from "../text/text";
import {
  getVirtualPlaylistThumbnailDreams,
  shouldVirtualPlaylistDisplayDots,
} from "@/utils/virtual-playlist.util";
import { ItemCardImage } from "./item-card-image";
import type { DreamStatusBadgeTone } from "@/utils/dream.util";
import { getDreamStatusBadge, isDreamPlayable } from "@/utils/dream.util";
import { ConfirmModal } from "@infinidream/shared/components/confirm-modal/confirm-modal";
import { AnchorLink } from "@/components/shared";
import PlaylistPlay from "@infinidream/shared/icons/playlist-play";
import { useNavigate } from "react-router-dom";

type DNDMode = "local" | "cross-window";
/**
 * "dream" - used to show dreams
 * "playlist" - used to show playlists
 * "keyframe" - used to show keyframes
 * "virtual-playlist" - used to show virtual playlists generated on frontend if dreams on feed shares same playlist
 */
export type ItemType = "dream" | "playlist" | "keyframe" | "virtual-playlist";

type Item = Dream | Omit<Playlist, "items"> | Keyframe | VirtualPlaylist;

type ItemCardProps = {
  /**
   * item playlist id
   */
  itemId?: number;
  type?: ItemType;
  item?: Item;
  draggable?: boolean;
  size?: Sizes;
  dndMode?: DNDMode;
  order?: number;
  deleteDisabled?: boolean;
  showPlayButton?: boolean;
  showStatusBadge?: boolean;
  /** Just the thumbnail and its overlays: no avatar, title or owner. */
  hideMetadata?: boolean;
  inline?: boolean;
  droppable?: boolean;
  showOrderNumber?: boolean;
  indexNumber?: number;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  onOrder?: (dropItem: SetItemOrder) => void;
  onDelete?: (event: React.MouseEvent) => void;
  deleteTooltipId?: string;
  showReorderControls?: boolean;
  disableMoveToTop?: boolean;
  disableMoveUp?: boolean;
  disableMoveDown?: boolean;
  disableMoveToBottom?: boolean;
  onMoveToTop?: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onMoveToBottom?: () => void;
};

const DND_MODES: { [key: string]: DNDMode } = {
  LOCAL: "local",
  CROSS_WINDOW: "cross-window",
} as const;

const ROUTE_MAP = {
  dream: ROUTES.VIEW_DREAM,
  playlist: ROUTES.VIEW_PLAYLIST,
  keyframe: ROUTES.VIEW_KEYFRAME,
  "virtual-playlist": ROUTES.VIEW_PLAYLIST,
} as const;

const STATUS_PLACEHOLDER_ICONS: Record<DreamStatusBadgeTone, IconDefinition> = {
  draft: faPenToSquare,
  uploading: faCloudArrowUp,
  processing: faWandMagicSparkles,
  failed: faExclamationCircle,
};

const getThumbnail = (type: string, item?: Item) => {
  switch (type) {
    case "dream":
      return (item as Dream)?.thumbnail;
    case "playlist":
      return (item as Playlist)?.thumbnail;
    case "keyframe":
      return (item as Keyframe)?.image;
    case "virtual-playlist":
      return null;
    default:
      return null;
  }
};

const ItemCardComponent: React.FC<ItemCardProps> = ({
  itemId = 0,
  type = "dream",
  item,
  draggable = false,
  size = "md",
  deleteDisabled = false,
  inline = false,
  showPlayButton = false,
  showStatusBadge = false,
  hideMetadata = false,
  showOrderNumber = false,
  indexNumber,
  dndMode = DND_MODES.CROSS_WINDOW,
  order = 0,
  droppable = false,
  onClick,
  onOrder,
  onDelete,
  deleteTooltipId,
  showReorderControls = false,
  disableMoveToTop = false,
  disableMoveUp = false,
  disableMoveDown = false,
  disableMoveToBottom = false,
  onMoveToTop,
  onMoveUp,
  onMoveDown,
  onMoveToBottom,
}) => {
  const cardRef = useRef<HTMLLIElement>(null);
  const tooltipRef = useRef<HTMLAnchorElement>(null);
  const { uuid, name, user, displayedOwner } = item ?? {};
  const thumbnail = useMemo(() => getThumbnail(type, item), [type, item]);
  const thumbnailDreams = useMemo(
    () => getVirtualPlaylistThumbnailDreams((item as VirtualPlaylist)?.dreams),
    [item],
  );

  const avatarUrl = useImage(
    displayedOwner ? displayedOwner?.avatar : user?.avatar,
    {
      width: 142,
      fit: "cover",
    },
  );
  const { t } = useTranslation();
  const theme = useTheme();
  const { socket } = useSocket();
  const isClientActive = useDesktopPresence();
  const { isDragging, setDragging, setDragPreview } = useItemCardListState();
  const navigate = useNavigate();

  /**
   * Handles highligth position 'top' or 'bottom'
   */
  const [highlightPosition, setHighlightPosition] =
    useState<HighlightPosition>();

  const [showClientNotConnectedModal, setShowClientNotConnectedModal] =
    useState<boolean>(false);

  const thumbnailUrl = useImage(thumbnail ?? "", {
    width: 420,
    fit: "cover",
  });

  /**
   * Generate a navigation route
   */
  const generateNavigationRoute = (): string | undefined => {
    // Get base route
    const baseRoute = ROUTE_MAP[type];
    if (!baseRoute || !item?.uuid) return undefined;

    // If item has a first dream child, add it to navigation as #ID
    const firstDream = thumbnailDreams?.[0];

    return firstDream
      ? `${baseRoute}/${item.uuid}#${firstDream.uuid}`
      : `${baseRoute}/${item.uuid}`;
  };

  const navigateRoute = generateNavigationRoute();

  const handlePlay: MouseEventHandler<HTMLButtonElement> = useCallback(
    (event) => {
      event.preventDefault();
      event.stopPropagation();

      if (type === "dream") {
        emitPlayDream(socket, item as Dream);
      } else if (type == "playlist") {
        emitPlayPlaylist(socket, item as Playlist);
      } else if (type === "virtual-playlist") {
        emitPlayPlaylist(socket, item as Playlist);

        /**
         * When item is a `virtual-playlist` should play first thumbnail dream
         */
        const firstDream = thumbnailDreams?.[0];
        if (firstDream) {
          emitPlayDream(socket, firstDream);
        }
      }
    },
    [t, socket, item, type, thumbnailDreams, isClientActive, navigate],
  );

  const handleDragStart = useCallback(
    (event: DragEvent) => {
      /**
       * prevent drag
       */
      if (!draggable) {
        event.preventDefault();
        return;
      }

      setDragging(true);
      event?.dataTransfer?.setData(
        DND_METADATA.ACTION,
        dndMode === DND_MODES.LOCAL ? DND_ACTIONS.ORDER : DND_ACTIONS.ADD,
      );
      event?.dataTransfer?.setData(DND_METADATA.TYPE, type as string);
      event?.dataTransfer?.setData(DND_METADATA.UUID, uuid!);
      event?.dataTransfer?.setData(DND_METADATA.ITEM_ID, String(itemId));
      event?.dataTransfer?.setData(DND_METADATA.ORDER, String(order));
      const dragImage = tooltipRef.current ?? cardRef.current;
      if (dragImage) event.dataTransfer?.setDragImage(dragImage, 0, 0);
      return false;
    },
    [draggable, itemId, uuid, type, order, dndMode, setDragging],
  );

  const handleDragEnter = useCallback(
    (event: DragEvent) => {
      event.preventDefault();
      event.stopPropagation();

      if (!isDragging) {
        return false;
      }
      return false;
    },
    [isDragging],
  );

  const handleDragLeave = useCallback((event: DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    /**
     * reset highlight position
     */
    setHighlightPosition(undefined);

    return false;
  }, []);

  const handleDragEnd = useCallback(
    (event: DragEvent) => {
      event.preventDefault();
      event.stopPropagation();

      setDragPreview(undefined);
      setDragging(false);
      return false;
    },
    [setDragPreview, setDragging],
  );

  const handleDrop = useCallback(
    (event: DragEvent) => {
      event.preventDefault();
      event.stopPropagation();
      /**
       * reset highlight position
       */
      setHighlightPosition(undefined);
      setDragPreview(undefined);
      const dt = event.dataTransfer;
      const action = dt?.getData(DND_METADATA.ACTION);
      const dropOrder = Number(dt?.getData(DND_METADATA.ORDER));
      const dropItemId = Number(dt?.getData(DND_METADATA.ITEM_ID));

      if (
        dndMode === "local" &&
        action === DND_ACTIONS.ORDER &&
        dropItemId === itemId
      ) {
        /**
         * if drag and drop item is same, do nothing
         */
        return false;
      } else if (dndMode === "local" && action === DND_ACTIONS.ORDER) {
        const newIndexValue =
          /**
           * if item was drag upperhalf, set current order, else increase one to current order
           */
          (highlightPosition === "top" ? order : order + 1) -
          /**
           * if drop order is over current order, not decrease one, else, decrease one to set correct order
           */
          (dropOrder > order ? 0 : 1);
        const dropItem: SetItemOrder = {
          id: dropItemId,
          currentIndex: dropOrder,
          newIndex: newIndexValue,
        };
        onOrder?.(dropItem);
      }

      return false;
    },
    [order, dndMode, onOrder, highlightPosition, itemId, setDragPreview],
  );

  const handleDragOver = useCallback((event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();

    /**
     *
     */
    const componentRect = (
      event?.currentTarget as HTMLDivElement
    ).getBoundingClientRect();

    const mouseY = event.clientY - componentRect.top;
    const newHighlightPosition =
      mouseY < componentRect.height / 2 ? "top" : "bottom";

    /**
     * set new highlight position
     */
    setHighlightPosition(newHighlightPosition);
  }, []);

  const preventContextMenu = useCallback(
    (e: Event) => {
      if (draggable) e.preventDefault();
    },
    [draggable],
  );

  const registerEvents = useCallback(() => {
    cardRef.current?.addEventListener("dragstart", handleDragStart);
    cardRef.current?.addEventListener("dragenter", handleDragEnter);
    cardRef.current?.addEventListener("dragleave", handleDragLeave);
    cardRef.current?.addEventListener("dragend", handleDragEnd);
    cardRef.current?.addEventListener("drop", handleDrop);
    cardRef.current?.addEventListener("dragover", handleDragOver);
    cardRef.current?.addEventListener("contextmenu", preventContextMenu);
  }, [
    cardRef,
    handleDragStart,
    handleDragEnter,
    handleDragLeave,
    handleDragEnd,
    handleDrop,
    handleDragOver,
    preventContextMenu,
  ]);

  const unregisterEvents = useCallback(() => {
    cardRef.current?.removeEventListener("dragstart", handleDragStart);
    cardRef.current?.removeEventListener("dragenter", handleDragEnter);
    cardRef.current?.removeEventListener("dragleave", handleDragLeave);
    cardRef.current?.removeEventListener("dragend", handleDragEnd);
    cardRef.current?.removeEventListener("drop", handleDrop);
    cardRef.current?.removeEventListener("dragover", handleDragOver);
    cardRef.current?.removeEventListener("contextmenu", preventContextMenu);
  }, [
    cardRef,
    handleDragStart,
    handleDragEnter,
    handleDragLeave,
    handleDragEnd,
    handleDrop,
    handleDragOver,
    preventContextMenu,
  ]);

  useEffect(() => {
    registerEvents();

    return () => unregisterEvents();
  }, [registerEvents, unregisterEvents]);

  const isDreamFailed = useMemo(
    () =>
      type === "dream" && (item as Dream)?.status === DreamStatusType.FAILED,
    [type, item],
  );

  const statusBadge = useMemo(
    () =>
      showStatusBadge && type === "dream"
        ? getDreamStatusBadge(item as Dream)
        : null,
    [showStatusBadge, type, item],
  );

  const thumbnailContent = useMemo(() => {
    if (type === "virtual-playlist") {
      return (
        <ThumbnailGrid size={size}>
          {thumbnailDreams.map((dream, index) => {
            const dreamFailed = dream?.status === DreamStatusType.FAILED;
            return (
              <ThumbnailGridItem key={index}>
                {dreamFailed ? (
                  <ThumbnailPlaceholder size={size}>
                    <FontAwesomeIcon
                      icon={faExclamationCircle}
                      style={{ fontSize: "48px", color: "#ff4444" }}
                    />
                  </ThumbnailPlaceholder>
                ) : (
                  <ItemCardImage size={size} src={dream.thumbnail} />
                )}
              </ThumbnailGridItem>
            );
          })}
        </ThumbnailGrid>
      );
    }

    if (isDreamFailed) {
      return (
        <ThumbnailPlaceholder size={size}>
          <FontAwesomeIcon
            icon={faExclamationCircle}
            style={{ fontSize: "64px", color: "#ff4444" }}
          />
        </ThumbnailPlaceholder>
      );
    }

    if (thumbnail) {
      return <ItemCardImage size={size} src={thumbnailUrl} />;
    }

    if (statusBadge) {
      return (
        <ThumbnailPlaceholder size={size}>
          <StatusPlaceholderIcon tone={statusBadge.tone}>
            <FontAwesomeIcon
              icon={STATUS_PLACEHOLDER_ICONS[statusBadge.tone]}
            />
          </StatusPlaceholderIcon>
        </ThumbnailPlaceholder>
      );
    }

    return (
      <ThumbnailPlaceholder size={size}>
        <FontAwesomeIcon icon={faPhotoFilm} />
      </ThumbnailPlaceholder>
    );
  }, [
    type,
    thumbnail,
    thumbnailDreams,
    size,
    thumbnailUrl,
    isDreamFailed,
    statusBadge,
  ]);

  const thumbnailAndPlayButton = useMemo(
    () => (
      <Row
        style={{ position: "relative" }}
        m={0}
        mb={hideMetadata ? 0 : 3}
        mr={inline ? [0, 4, 4, 4] : 0}
        flex={["auto", 0, 0, 0]}
      >
        {thumbnailContent}
        {type === "dream" && item && (
          <DreamProgressOverlay dream={item as Dream} />
        )}
        {type === "playlist" && item && (
          <PlaylistProgressOverlay progress={(item as Playlist)?.progress} />
        )}

        {statusBadge && statusBadge.tone !== "processing" && (
          <StatusBadge tone={statusBadge.tone}>
            {t(statusBadge.labelKey)}
          </StatusBadge>
        )}

        {showPlayButton &&
          !statusBadge &&
          (type !== "dream" || isDreamPlayable(item as Dream)) && (
            <Row
              justifyContent="flex-end"
              style={{ position: "absolute", top: 0, right: 0 }}
            >
              <PlayButton
                type="button"
                buttonType="default"
                transparent
                playType={type}
                after={
                  type === "dream" ? (
                    <span>
                      <FontAwesomeIcon icon={faPlay} />
                    </span>
                  ) : (
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <PlaylistPlay />
                    </span>
                  )
                }
                onClick={handlePlay}
              />
            </Row>
          )}

        {type == "virtual-playlist" &&
          shouldVirtualPlaylistDisplayDots(
            (item as VirtualPlaylist).dreams,
          ) && (
            <Row
              justifyContent="flex-end"
              style={{ position: "absolute", bottom: 0, right: 0 }}
              mb="0"
            >
              <Text mr="1rem" fontSize="2rem">
                <FontAwesomeIcon icon={faEllipsis} />
              </Text>
            </Row>
          )}
      </Row>
    ),
    [
      thumbnailContent,
      handlePlay,
      item,
      type,
      inline,
      hideMetadata,
      showPlayButton,
      statusBadge,
      t,
    ],
  );

  const onHideClientNotConnectedModal = () =>
    setShowClientNotConnectedModal(false);

  const handleReorderAction =
    (action?: () => void) => (event: React.MouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
      event.stopPropagation();
      action?.();
    };

  const handleCardClick: MouseEventHandler<HTMLAnchorElement> = useCallback(
    (event) => {
      onClick?.(event);
    },
    [onClick],
  );

  return (
    <>
      <ConfirmModal
        isOpen={showClientNotConnectedModal}
        onCancel={onHideClientNotConnectedModal}
        onConfirm={onHideClientNotConnectedModal}
        title={t("page.view_dream.client_not_connected_modal_title")}
        confirmText={t("page.view_dream.client_not_connected_modal_ok")}
        cancelText=""
        text={
          <Text>
            Start the app for the remote control, and try again.
            <br />
            <br />
            <AnchorLink to={ROUTES.INSTALL} type="primary">
              Install
            </AnchorLink>{" "}
            it first if needed.
            <br />
            <br />
            You can also play with the{" "}
            <AnchorLink to={ROUTES.REMOTE_CONTROL} type="primary">
              web client
            </AnchorLink>
            .
          </Text>
        }
      />
      <StyledItemCard
        data-element-uuid={uuid}
        data-item-id={itemId}
        data-order={order}
        data-dnd-mode={dndMode}
        ref={cardRef}
        size={size}
        draggable={draggable}
      >
        <>
          <ItemCardAnchor to={navigateRoute ?? ""} onClick={handleCardClick}>
            <Row
              flex="auto"
              margin="0"
              padding="3"
              justifyContent="space-between"
              flexDirection={["column", "row", "row", "row"]}
              style={{ position: "relative" }}
            >
              {(onDelete || showOrderNumber) && (
                <Row
                  alignItems="center"
                  m={0}
                  flexDirection={["row", "column", "column", "column"]}
                >
                  {onDelete && !deleteDisabled && (
                    <Button
                      type="button"
                      buttonType="danger"
                      transparent
                      onClick={onDelete}
                      style={{
                        fontSize: "1.6rem",
                        alignItems: "flex-start",
                      }}
                      data-tooltip-id={deleteTooltipId}
                    >
                      <FontAwesomeIcon
                        icon={faXmark}
                        style={{ paddingTop: 0 }}
                      />
                    </Button>
                  )}
                  {showOrderNumber && (
                    <Text
                      style={{
                        fontSize:
                          indexNumber && indexNumber >= 1000
                            ? "0.8rem"
                            : "1.2rem",
                        fontWeight: "bold",
                        color: theme.textBodyColor,
                        marginBottom: "4px",
                        marginRight: "6px",
                      }}
                    >
                      #{indexNumber}
                    </Text>
                  )}
                </Row>
              )}
              {inline && thumbnailAndPlayButton}
              <Column
                flex="auto"
                margin="0"
                padding="0"
                justifyContent="center"
              >
                {!inline && thumbnailAndPlayButton}
                {!hideMetadata && (
                  <Row mb={0}>
                    <Column mr="3">
                      <Avatar size="sm" url={avatarUrl} />
                    </Column>
                    <Column justifyContent="center">
                      {/* card title */}
                      <ItemTitleText
                        ref={tooltipRef}
                        className="itemCard__title"
                      >
                        {type === "playlist" || type === "virtual-playlist" ? (
                          <FontAwesomeIcon icon={faListUl} />
                        ) : type === "dream" &&
                          (item as Dream)?.mediaType ===
                            DreamMediaType.IMAGE ? (
                          <FontAwesomeIcon icon={faImage} />
                        ) : (
                          <FontAwesomeIcon icon={faFilm} />
                        )}{" "}
                        {name || t("components.item_card.unnamed")}
                      </ItemTitleText>

                      {/* user name */}
                      <UsernameText color={theme.textPrimaryColor} mt="2">
                        {getUserName(displayedOwner ?? user)}
                      </UsernameText>
                    </Column>
                  </Row>
                )}
              </Column>
              {showReorderControls && (
                <ReorderActionsWrap>
                  <ReorderActions>
                    <ReorderActionButton
                      type="button"
                      onClick={handleReorderAction(onMoveToTop)}
                      disabled={disableMoveToTop}
                      aria-label={t("page.view_playlist.move_item_to_first")}
                      title={t("page.view_playlist.move_item_to_first")}
                    >
                      <FontAwesomeIcon icon={faAnglesUp} />
                    </ReorderActionButton>
                    <ReorderActionButton
                      type="button"
                      onClick={handleReorderAction(onMoveUp)}
                      disabled={disableMoveUp}
                      aria-label={t("page.view_playlist.move_item_up")}
                      title={t("page.view_playlist.move_item_up")}
                    >
                      <FontAwesomeIcon icon={faChevronUp} />
                    </ReorderActionButton>
                    <ReorderActionButton
                      type="button"
                      onClick={handleReorderAction(onMoveDown)}
                      disabled={disableMoveDown}
                      aria-label={t("page.view_playlist.move_item_down")}
                      title={t("page.view_playlist.move_item_down")}
                    >
                      <FontAwesomeIcon icon={faChevronDown} />
                    </ReorderActionButton>
                    <ReorderActionButton
                      type="button"
                      onClick={handleReorderAction(onMoveToBottom)}
                      disabled={disableMoveToBottom}
                      aria-label={t("page.view_playlist.move_item_to_last")}
                      title={t("page.view_playlist.move_item_to_last")}
                    >
                      <FontAwesomeIcon icon={faAnglesDown} />
                    </ReorderActionButton>
                  </ReorderActions>
                </ReorderActionsWrap>
              )}
            </Row>
          </ItemCardAnchor>
          {droppable && (
            <HighlightBorder
              isHighlighted={!!highlightPosition}
              position={highlightPosition}
              isFirst={order === 0}
            />
          )}
        </>
      </StyledItemCard>
    </>
  );
};

type ItemCardSkeletonProps = {
  size?: Sizes;
  children?: React.ReactNode;
};

export const ItemCardSkeleton: React.FC<ItemCardSkeletonProps> = ({
  size = "md",
  children,
}) => <StyledItemCardSkeleton size={size}>{children}</StyledItemCardSkeleton>;

const isVirtualPlaylist = (item: Item): item is VirtualPlaylist =>
  Boolean(item) && "dreams" in item;

const sameThumbnailDreams = (
  prevItem: VirtualPlaylist,
  nextItem: VirtualPlaylist,
): boolean => {
  const prev = getVirtualPlaylistThumbnailDreams(prevItem?.dreams);
  const next = getVirtualPlaylistThumbnailDreams(nextItem?.dreams);
  return (
    prev.length === next.length &&
    prev.every((dream, index) => dream.id === next[index]?.id)
  );
};

const ownerAvatar = (item: Item) =>
  item.displayedOwner ? item.displayedOwner.avatar : item.user?.avatar;

const PROGRESS_FIELDS: Record<keyof PlaylistProgressData, true> = {
  total: true,
  queued: true,
  rendering: true,
  ingesting: true,
  completed: true,
  failed: true,
  idle: true,
  remaining: true,
};

const samePlaylistProgress = (
  prev?: PlaylistProgressData,
  next?: PlaylistProgressData,
): boolean => {
  if (prev === next) return true;
  if (!prev || !next) return false;
  return (Object.keys(PROGRESS_FIELDS) as (keyof PlaylistProgressData)[]).every(
    (field) => prev[field] === next[field],
  );
};

const areItemsEqual = (
  type: ItemType | undefined,
  prevItem: Item | undefined,
  nextItem: Item | undefined,
): boolean => {
  if (prevItem === nextItem) return true;
  if (!prevItem || !nextItem) return false;
  if (prevItem.uuid !== nextItem.uuid) return false;

  if (isVirtualPlaylist(prevItem) && isVirtualPlaylist(nextItem)) {
    return sameThumbnailDreams(prevItem, nextItem);
  }

  const prevDream = prevItem as Dream;
  const nextDream = nextItem as Dream;
  const prevPlaylist = prevItem as Playlist;
  const nextPlaylist = nextItem as Playlist;

  return (
    prevItem.name === nextItem.name &&
    getThumbnail(type ?? "", prevItem) === getThumbnail(type ?? "", nextItem) &&
    ownerAvatar(prevItem) === ownerAvatar(nextItem) &&
    getUserName(prevItem.displayedOwner ?? prevItem.user) ===
      getUserName(nextItem.displayedOwner ?? nextItem.user) &&
    prevDream.status === nextDream.status &&
    prevDream.mediaType === nextDream.mediaType &&
    prevDream.jobProgress?.stage === nextDream.jobProgress?.stage &&
    prevDream.jobProgress?.progress === nextDream.jobProgress?.progress &&
    samePlaylistProgress(prevPlaylist.progress, nextPlaylist.progress)
  );
};

const arePropsEqual = (
  prevProps: ItemCardProps,
  nextProps: ItemCardProps,
): boolean => {
  const keys = new Set([
    ...Object.keys(prevProps),
    ...Object.keys(nextProps),
  ]) as Set<keyof ItemCardProps>;

  for (const key of keys) {
    if (key === "item") {
      if (!areItemsEqual(nextProps.type, prevProps.item, nextProps.item))
        return false;
    } else if (prevProps[key] !== nextProps[key]) {
      return false;
    }
  }

  return true;
};

export const ItemCard = memo(ItemCardComponent, arePropsEqual);

export default ItemCard;
