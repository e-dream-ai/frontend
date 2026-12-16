import {
  useDreamProgress,
  getDreamProgressQueryKey,
} from "@infinidream/shared/hooks/useDreamProgress";
import { DreamProgress } from "@infinidream/shared/components/dream-progress/dream-progress";
import { isActiveProgress } from "@infinidream/shared/utils/job-progress.util";
import { useDeleteDream } from "@/api/dream/mutation/useDeleteDream";
import { useUpdateDream } from "@/api/dream/mutation/useUpdateDream";
import { useUpdateThumbnailDream } from "@/api/dream/mutation/useUpdateThumbnailDream";
import { useDream } from "@infinidream/shared/api/dream/query/useDream";
import queryClient from "@infinidream/shared/api/query-client";
import { ConfirmModal } from "@infinidream/shared/components/confirm-modal/confirm-modal";
import { Button, ItemCard, ItemCardList, Row } from "@/components/shared";
import Container from "@/components/shared/container/container";
import Restricted from "@/components/shared/restricted/restricted";
import { Column } from "@infinidream/shared/components/row/row";
import { Section } from "@/components/shared/section/section";
import { Spinner } from "@infinidream/shared/components/spinner/spinner";
import { DREAM_PERMISSIONS } from "@infinidream/shared/constants/permissions.constants";
import { ROUTES } from "@infinidream/shared/constants/routes.constants";
import { ROLES } from "@infinidream/shared/constants/role.constants";
import useAuth from "@infinidream/shared/hooks/useAuth";
import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import type { Id } from "react-toastify";
import router from "@/routes/router";
import type { UpdateDreamFormOutput } from "@/forms/dream-edit-form";
import { dreamEditForm } from "@/forms/dream-edit-form";
import type { HandleChangeFile, MultiMediaState } from "@/types/media.types";
import {
  DreamVideoInput,
  DreamImageInput,
  ViewDreamInputs,
} from "./view-dream-inputs";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircle,
  faCopy,
  faExclamationCircle,
  faEye,
  faImage,
  faFlag,
  faGears,
  faPencil,
  faPlay,
  faSave,
  faThumbsDown,
  faThumbsUp,
  faTimes,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import {
  DreamStatusType,
  DreamMediaType,
} from "@infinidream/shared/types/dream.types";
import {
  Video,
  VideoPlaceholder,
  ErrorTextAreaGroup,
  ErrorTextAreaRow,
  ErrorTextAreaBefore,
  ErrorTextArea,
} from "./view-dream.styled";
import { isAdmin } from "@/utils/user.util";
import usePermission from "@infinidream/shared/hooks/usePermission";
import { useUploadDreamVideo } from "@/api/dream/hooks/useUploadDreamVideo";
import useSocket from "@infinidream/shared/hooks/useSocket";
import { emitPlayDream } from "@infinidream/shared/utils/socket.util";
import { truncateString } from "@/utils/string.util";
import { AnchorLink } from "@/components/shared";
import { useProcessDream } from "@/api/dream/mutation/useProcessDream";
import { useCreateDreamFromPrompt } from "@infinidream/shared/api/dream/mutation/useCreateDreamFromPrompt";
import { useCancelDream } from "@/api/dream/mutation/useCancelDream";
import { useGetDreamPreview } from "@/api/dream/mutation/useGetDreamPreview";
import type { User } from "@infinidream/shared/types/auth.types";
import { useUpvoteDream } from "@/api/dream/mutation/useUpvoteDream";
import { useDownvoteDream } from "@/api/dream/mutation/useDownvoteDream";
import { useUnvoteDream } from "@/api/dream/mutation/useUnvoteDream";
import { useDreamVote } from "@/api/dream/query/useDreamVote";
import { VoteType } from "@/types/vote.types";
import { FilmstripGallery } from "@/components/shared/filmstrip-gallery/filmstrip-gallery";
import { PlaylistCheckboxMenu } from "@/components/shared/playlist-checkbox-menu/playlist-checkbox-menu";
import { OpenInStudio } from "@/components/shared/open-in-studio";
import { useEditorProjectByDream } from "@infinidream/shared/api/editor-project/query/useEditorProjects";
import { NotFound } from "@/components/shared/not-found/not-found";
import {
  getDreamProcessingPhase,
  serializeDreamPrompt,
} from "@/utils/dream.util";
import { ReportDreamModal } from "@/components/modals/report-dream.modal";
import { useUpdateReport } from "@/api/report/mutation/useUpdateReport";
import { Tooltip } from "react-tooltip";
import {
  TOAST_DEFAULT_CONFIG,
  TOOLTIP_DELAY_MS,
} from "@/constants/toast.constants";
import { useDeletePlaylistItem } from "@infinidream/shared/api/playlist/mutation/useDeletePlaylistItem";
import { PLAYLIST_PERMISSIONS } from "@infinidream/shared/constants/permissions.constants";
import PermissionContext from "@infinidream/shared/context/permission.context";
import type { Dream } from "@infinidream/shared/types/dream.types";
import type { ApiResponse } from "@infinidream/shared/types/api.types";
import Text from "@/components/shared/text/text";
import { useModels } from "@infinidream/shared/api/model/query/useModels";
import { estimateUnitCostUsd } from "@infinidream/shared/utils/model-cost.util";
import { useCreditGuard } from "@infinidream/shared/hooks/useCreditGuard";
import { CostEstimate } from "@infinidream/shared/components/cost-estimate/cost-estimate";
import { dreamKeys } from "@infinidream/shared/api/dream/dream.keys";
import { userKeys } from "@infinidream/shared/api/user/user.keys";

type Params = { uuid: string };

type DreamModal =
  | "remix"
  | "process"
  | "cancel"
  | "delete"
  | "report"
  | "processReport"
  | "clientNotConnected";

const SectionID = "dream";

const FALLBACK_ERROR_MESSAGE = "An error occurred while processing this dream.";

const PREVIEW_FRAME_ALGORITHMS = new Set([
  "deforum",
  "enhance",
  "minimax-h3-animatediff-lora",
  "nvidia-uprez",
]);

const formatDreamError = (error?: string | null): string => {
  if (!error) {
    return "";
  }

  const trimmedError = error.trim();
  if (!trimmedError) {
    return "";
  }

  try {
    const parsed = JSON.parse(trimmedError);
    if (typeof parsed === "object" && parsed !== null) {
      const parts: string[] = [];

      if (typeof parsed.error_message === "string") {
        const message = parsed.error_message.trim();
        if (message) {
          parts.push(message);
        }
      }

      if (typeof parsed.error === "string") {
        const message = parsed.error.trim();
        if (message && !parts.length) {
          parts.push(message);
        }
      }

      if (typeof parsed.message === "string") {
        const message = parsed.message.trim();
        if (message && !parts.length) {
          parts.push(message);
        }
      }

      if (typeof parsed.error_traceback === "string") {
        const trace = parsed.error_traceback.trim();
        if (trace) {
          parts.push(trace);
        }
      } else if (typeof parsed.stack === "string") {
        const stack = parsed.stack.trim();
        if (stack) {
          parts.push(stack);
        }
      }

      if (parts.length) {
        return parts.join("\n\n");
      }

      return JSON.stringify(parsed, null, 2);
    }
  } catch {
    // noop
  }

  return trimmedError;
};

const updateToast = (
  toastId: Id,
  type: "success" | "error",
  message: string,
) => {
  toast.update(toastId, {
    render: message,
    type,
    isLoading: false,
    ...TOAST_DEFAULT_CONFIG,
  });
};

const ViewDreamPage: React.FC = () => {
  const { t } = useTranslation();
  const { uuid } = useParams<Params>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [editingDreamUuid, setEditingDreamUuid] = useState<string | null>(null);
  const editMode = editingDreamUuid === uuid;
  const [video, setVideo] = useState<MultiMediaState>();
  const [originalImage, setOriginalImage] = useState<MultiMediaState>();
  const [thumbnail, setTumbnail] = useState<MultiMediaState>();
  const [isVideoRemoved, setIsVideoRemoved] = useState<boolean>(false);
  const [isOriginalImageRemoved, setIsOriginalImageRemoved] =
    useState<boolean>(false);
  const [isThumbnailRemoved, setIsThumbnailRemoved] = useState<boolean>(false);

  const [activeModal, setActiveModal] = useState<DreamModal | null>(null);
  const [removingPlaylistItemId, setRemovingPlaylistItemId] = useState<
    number | null
  >(null);
  const validatePromptRef = useRef<(() => boolean) | null>(null);
  const resetPromptRef = useRef<(() => void) | null>(null);

  const upvoteMutation = useUpvoteDream(uuid);
  const downvoteMutation = useDownvoteDream(uuid);
  const unvoteMutation = useUnvoteDream(uuid);
  const remixDreamMutation = useCreateDreamFromPrompt();

  const { data, isPending: isDreamLoading, refetch, isError } = useDream(uuid);

  const { data: voteData, refetch: refetchVote } = useDreamVote(uuid);

  const { socket } = useSocket();

  const dream = data?.data?.dream;
  const jobProgress = useDreamProgress(
    dream?.uuid === uuid ? dream : undefined,
    { poll: true },
  );
  const jobStatus = jobProgress?.status;

  const displayDream = useMemo(() => {
    if (!dream || dream.uuid === uuid) return dream;
    return {
      ...dream,
      video: "",
      thumbnail: "",
      original_video: undefined,
      filmstrip: undefined,
    };
  }, [dream, uuid]);

  const vote = useMemo(() => voteData?.data?.vote, [voteData]);
  const isImageDream = useMemo(
    () => dream?.mediaType === DreamMediaType.IMAGE,
    [dream],
  );
  const playlistItems = useMemo(() => dream?.playlistItems, [dream]);
  const reports = useMemo(() => dream?.reports ?? [], [dream]);
  const isDreamReported = useMemo(
    () => Boolean(dream?.reports?.length),
    [dream],
  );
  const formattedDreamError = useMemo(
    () => formatDreamError(dream?.error),
    [dream?.error],
  );

  useEffect(() => {
    if (dream?.status === DreamStatusType.PROCESSED && !editMode) {
      setTumbnail(undefined);
    }
  }, [dream?.status, editMode]);

  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval> | null = null;

    if (
      dream &&
      dream.status !== DreamStatusType.PROCESSED &&
      dream.status !== DreamStatusType.FAILED
    ) {
      intervalId = setInterval(() => {
        void refetch();
      }, 5000);
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [dream, refetch]);

  const { mutate: mutateDream, isPending: isLoadingDreamMutation } =
    useUpdateDream(uuid);
  const processDreamMutation = useProcessDream(uuid);
  const cancelDreamMutation = useCancelDream(uuid);
  const getDreamPreviewMutation = useGetDreamPreview(uuid);
  const uploadDreamVideoMutation = useUploadDreamVideo({
    navigateToDream: false,
  });
  const { mutate: mutateDeletePlaylistItem } = useDeletePlaylistItem();
  const {
    mutate: mutateThumbnailDream,
    isPending: isLoadingThumbnailDreamMutation,
  } = useUpdateThumbnailDream(uuid);
  const { mutate: mutateDeleteDream, isPending: isLoadingDeleteDreamMutation } =
    useDeleteDream(uuid);

  const { isAllowedTo } = useContext(PermissionContext);

  const isLoading =
    isLoadingDreamMutation ||
    uploadDreamVideoMutation.isLoading ||
    isLoadingThumbnailDreamMutation;

  const {
    mutateAsync: processReportMutateAsync,
    isPending: isProcessingReport,
  } = useUpdateReport();

  const formMethods = useForm({
    resolver: dreamEditForm.resolver,
    defaultValues: { name: "" },
    mode: "onChange",
  });

  const isDreamProcessingRaw: boolean = useMemo(
    () =>
      dream?.status === DreamStatusType.QUEUE ||
      dream?.status === DreamStatusType.PROCESSING,
    [dream],
  );

  const isDreamProcessing = isActiveProgress(jobProgress);
  const dreamProcessingPhase = getDreamProcessingPhase(
    isDreamProcessing,
    jobStatus,
    jobProgress?.stage,
  );

  const isDreamFailed: boolean = useMemo(
    () => dream?.status === DreamStatusType.FAILED,
    [dream],
  );

  const isUserAdmin = useMemo(() => isAdmin(user as User), [user]);

  const isOwner: boolean = useMemo(
    () => (user?.id ? user?.id === dream?.user?.id : false),
    [dream, user],
  );

  const isCreator = useMemo(
    () => user?.role?.name === ROLES.CREATOR_GROUP,
    [user],
  );

  const hasPrompt = useMemo(() => Boolean(dream?.prompt), [dream]);
  const hasOriginalVideo = useMemo(
    () => Boolean(dream?.original_video),
    [dream],
  );

  const promptMeta = useMemo(() => {
    if (!dream?.prompt) return null;
    try {
      const parsed =
        typeof dream.prompt === "string"
          ? JSON.parse(dream.prompt)
          : dream.prompt;
      return {
        algorithm: parsed?.infinidream_algorithm ?? null,
        durationSec:
          typeof parsed?.duration === "number" ? parsed.duration : undefined,
        imageSize: typeof parsed?.size === "string" ? parsed.size : undefined,
      };
    } catch {
      return null;
    }
  }, [dream?.prompt]);

  const dreamAlgorithm = promptMeta?.algorithm ?? null;

  const { data: modelsData } = useModels();
  const rerunModel = useMemo(
    () => modelsData?.data?.models?.find((m) => m.id === dreamAlgorithm),
    [modelsData, dreamAlgorithm],
  );
  const rerunCostUsd = useMemo(
    () =>
      estimateUnitCostUsd(rerunModel, {
        durationSec: promptMeta?.durationSec,
        imageSize: promptMeta?.imageSize,
      }),
    [rerunModel, promptMeta],
  );

  const { guardOverBudget } = useCreditGuard(rerunCostUsd);

  const isCancellableDream = hasPrompt;

  const supportsPreviewFrame = useMemo(
    () => PREVIEW_FRAME_ALGORITHMS.has(dreamAlgorithm ?? ""),
    [dreamAlgorithm],
  );

  const showRerunButton = useMemo(
    () =>
      (isUserAdmin && (hasPrompt || hasOriginalVideo)) ||
      (isOwner && isCreator && (hasPrompt || hasOriginalVideo)),
    [isUserAdmin, isOwner, isCreator, hasPrompt, hasOriginalVideo],
  );

  const showEditButton = !editMode;
  const showSaveAndCancelButtons = editMode && !isDreamProcessingRaw;

  const canOpenStudio = usePermission({
    permission: DREAM_PERMISSIONS.CAN_CREATE_DREAM,
  });
  const { project: studioProject } = useEditorProjectByDream(
    dream?.uuid,
    (isOwner || canOpenStudio) && Boolean(dream?.playlistItems?.length),
  );

  // Owners remix too: a copy to tweak and rerun, leaving the original intact.
  // Admins can create dreams as well (the backend allows both roles).
  const showRemixButton = (isCreator || isUserAdmin) && hasPrompt;
  // Handlers
  const handleMutateVideoDream = async (data: UpdateDreamFormOutput) => {
    if (isImageDream) {
      if (isOriginalImageRemoved || originalImage?.file) {
        try {
          await uploadDreamVideoMutation.mutateAsync({
            file: originalImage?.file,
            dream,
          });
          handleMutateThumbnailDream(data);
        } catch {
          toast.error(t("page.view_dream.error_updating_dream"));
        }
      } else {
        handleMutateThumbnailDream(data);
      }
      return;
    }

    if (isVideoRemoved || video?.file) {
      try {
        await uploadDreamVideoMutation.mutateAsync({
          file: video?.file,
          dream,
        });
        handleMutateThumbnailDream(data);
      } catch {
        toast.error(t("page.view_dream.error_updating_dream"));
      }
    } else {
      handleMutateThumbnailDream(data);
    }
  };

  const handleMutateThumbnailDream = (data: UpdateDreamFormOutput) => {
    if (isThumbnailRemoved || thumbnail?.file) {
      mutateThumbnailDream(
        { file: thumbnail?.file as Blob },
        {
          onSuccess: (response) => {
            if (response.success) {
              handleMutateDream(data);
            } else {
              toast.error(
                `${t("page.view_dream.error_updating_dream")} ${
                  response.message
                }`,
              );
            }
          },
          onError: () => {
            toast.error(t("page.view_dream.error_updating_dream"));
          },
        },
      );
    } else {
      handleMutateDream(data);
    }
  };

  const handleMutateDream = (data: UpdateDreamFormOutput) => {
    mutateDream(dreamEditForm.toRequest(data, isUserAdmin), {
      onSuccess: (data) => {
        const dream = data?.data?.dream;
        if (data.success) {
          queryClient.setQueryData(dreamKeys.detail(dream?.uuid), data);
          toast.success(t("page.view_dream.dream_updated_successfully"));
          setEditingDreamUuid(null);
        } else {
          toast.error(
            `${t("page.view_dream.error_updating_dream")} ${data.message}`,
          );
        }
      },
      onError: () => {
        toast.error(t("page.view_dream.error_updating_dream"));
      },
    });
  };

  const handleRemoveDreamFromPlaylist = useCallback(
    (playlistItemId: number, playlistUUID?: string) =>
      (event: React.MouseEvent) => {
        event.preventDefault();
        event.stopPropagation();
        if (!playlistUUID || removingPlaylistItemId === playlistItemId) return;

        const toastId = toast.loading(
          t("page.view_dream.removing_dream_from_playlist"),
        );
        setRemovingPlaylistItemId(playlistItemId);
        mutateDeletePlaylistItem(
          { playlistUUID, itemId: playlistItemId },
          {
            onSuccess: (response) => {
              if (!response.success) {
                const message =
                  response.message ??
                  t("page.view_dream.error_removing_dream_from_playlist");
                updateToast(toastId, "error", message);
                return;
              }
              queryClient.setQueryData<ApiResponse<{ dream: Dream }>>(
                dreamKeys.detail(uuid),
                (oldData) => {
                  if (!oldData?.data?.dream) return oldData;
                  const newPlaylistItems =
                    oldData.data.dream.playlistItems?.filter(
                      (item) => item.id !== playlistItemId,
                    ) ?? [];
                  return {
                    ...oldData,
                    data: {
                      ...oldData.data,
                      dream: {
                        ...oldData.data.dream,
                        playlistItems: newPlaylistItems,
                      },
                    },
                  };
                },
              );
              updateToast(
                toastId,
                "success",
                t("page.view_dream.dream_removed_from_playlist"),
              );
            },
            onError: () =>
              updateToast(
                toastId,
                "error",
                t("page.view_dream.error_removing_dream_from_playlist"),
              ),
            onSettled: () =>
              setRemovingPlaylistItemId((currentId) =>
                currentId === playlistItemId ? null : currentId,
              ),
          },
        );
      },
    [mutateDeletePlaylistItem, removingPlaylistItemId, t, uuid],
  );

  const onSubmit = (data: UpdateDreamFormOutput) => {
    if (validatePromptRef.current) {
      const isValid = validatePromptRef.current();
      if (!isValid) {
        return;
      }
    }
    void handleMutateVideoDream(data);
  };

  const onError = (errors: unknown) => {
    console.error("Form validation errors:", errors);
    toast.error(t("page.view_dream.error_validating_form"));
  };

  const handleEdit = (event: React.MouseEvent) => {
    event.preventDefault();
    setEditingDreamUuid(uuid ?? null);
  };

  const handleRemixDream = async () => {
    if (
      !dream ||
      dream.uuid !== uuid ||
      !showRemixButton ||
      remixDreamMutation.isPending
    ) {
      return;
    }
    const prompt = serializeDreamPrompt(dream.prompt);
    if (!prompt) return;

    const name = `${dream.name ?? ""} ${t(
      "page.view_dream.remix_name_suffix",
    )}`.trim();

    try {
      const response = await remixDreamMutation.mutateAsync({
        name,
        prompt,
        sourceUrl: dream.uuid,
        draft: true,
      });

      const newDream = response.data?.dream;
      if (!response.success || !newDream?.uuid) {
        toast.error(t("page.view_dream.error_remixing_dream"));
        return;
      }

      queryClient.setQueryData(dreamKeys.detail(newDream.uuid), response);
      closeModal();
      setEditingDreamUuid(newDream.uuid);
      void navigate(`${ROUTES.VIEW_DREAM}/${newDream.uuid}`);
    } catch {
      toast.error(t("page.view_dream.error_remixing_dream"));
    }
  };

  const handleCancel = (event: React.MouseEvent) => {
    event.preventDefault();
    resetRemoteDreamForm();
    if (resetPromptRef.current) {
      resetPromptRef.current();
    }
    setIsVideoRemoved(false);
    setIsOriginalImageRemoved(false);
    setIsThumbnailRemoved(false);
    setVideo(undefined);
    setOriginalImage(undefined);
    setTumbnail(undefined);
    setEditingDreamUuid(null);
  };

  const handleGetPreview = async (event: React.MouseEvent) => {
    event.preventDefault();
    try {
      const response = await getDreamPreviewMutation.mutateAsync();
      if (response?.success && response.data?.preview_frame) {
        let previewUrl = response.data.preview_frame;
        if (!previewUrl.startsWith("data:image")) {
          previewUrl = `data:image/jpeg;base64,${previewUrl}`;
        }
        setTumbnail({ url: previewUrl });
      } else {
        if (jobStatus === "IN_QUEUE") {
          toast.error(t("page.view_dream.rendering_hasnt_started_yet"));
        } else {
          toast.error(t("page.view_dream.error_fetching_preview"));
        }
      }
    } catch {
      if (jobStatus === "IN_QUEUE") {
        toast.error(t("page.view_dream.rendering_hasnt_started_yet"));
      } else {
        toast.error(t("page.view_dream.error_fetching_preview"));
      }
    }
  };

  const openModal = useCallback(
    (modal: DreamModal) => setActiveModal(modal),
    [],
  );
  const closeModal = useCallback(() => setActiveModal(null), []);

  const handleFlagButton = useCallback(() => {
    // Show process report dream modal when dream is reported and authenticated user is admin
    openModal(isDreamReported && isUserAdmin ? "processReport" : "report");
  }, [isDreamReported, isUserAdmin, openModal]);

  const resetRemoteDreamForm = useCallback(() => {
    formMethods.reset(
      dreamEditForm.toValues({ dream, isAdmin: isUserAdmin, t }),
    );
  }, [formMethods, dream, isUserAdmin, t]);

  const handleRemoveVideo = () => {
    setIsVideoRemoved(true);
  };

  const handleRemoveOriginalImage = () => {
    setIsOriginalImageRemoved(true);
  };

  const handleRemoveThumbnail = () => {
    setIsThumbnailRemoved(true);
  };

  const handleVideoChange: HandleChangeFile = (files) => {
    if (files instanceof FileList) {
      return;
    } else {
      setVideo({ file: files, url: URL.createObjectURL(files) });
    }
    setIsVideoRemoved(false);
  };

  const handleOriginalImageChange: HandleChangeFile = (files) => {
    if (files instanceof FileList) {
      return;
    } else {
      setOriginalImage({ file: files, url: URL.createObjectURL(files) });
    }
    setIsOriginalImageRemoved(false);
  };

  const handleThumbnailChange: HandleChangeFile = (files) => {
    if (files instanceof FileList) {
      return;
    } else {
      setTumbnail({ file: files, url: URL.createObjectURL(files) });
    }
    setIsThumbnailRemoved(false);
  };

  const onConfirmProcessDream = async () => {
    try {
      const response = await processDreamMutation.mutateAsync();
      if (response?.success) {
        toast.success(`${t("page.view_dream.dream_processing_successfully")}`);
        setTumbnail(undefined);
        void queryClient.invalidateQueries({
          queryKey: getDreamProgressQueryKey(uuid),
        });
        void refetch();
        void queryClient.invalidateQueries({
          queryKey: userKeys.detail(user?.uuid),
        });
        closeModal();
      } else {
        toast.error(`${t("page.view_dream.error_processing_dream")}`);
      }
    } catch (error) {
      const serverMessage = (
        error as { response?: { data?: { message?: string } } }
      )?.response?.data?.message;
      toast.error(serverMessage || t("page.view_dream.error_processing_dream"));
    }
  };

  const onConfirmCancelDream = async () => {
    try {
      const response = await cancelDreamMutation.mutateAsync();
      if (!response?.success) {
        toast.error(`${t("page.view_dream.error_cancelling_dream")}`);
        return;
      }

      setTumbnail(undefined);
      void queryClient.invalidateQueries({
        queryKey: getDreamProgressQueryKey(uuid),
      });
      closeModal();

      if (!response.data?.jobFound) {
        toast.success(
          response.data?.statusRestored
            ? `${t("page.view_dream.dream_stale_state_cleared")}`
            : `${t("page.view_dream.dream_job_already_finished")}`,
        );
        void refetch();
        return;
      }

      toast.success(`${t("page.view_dream.dream_cancelled_successfully")}`);

      const cancelledStatus = response.data.dream?.status;
      if (cancelledStatus) {
        queryClient.setQueryData<ApiResponse<{ dream: Dream }>>(
          dreamKeys.detail(uuid),
          (oldData) =>
            oldData?.data?.dream
              ? {
                  ...oldData,
                  data: {
                    ...oldData.data,
                    dream: { ...oldData.data.dream, status: cancelledStatus },
                  },
                }
              : oldData,
        );
      } else {
        void refetch();
      }
    } catch {
      toast.error(`${t("page.view_dream.error_cancelling_dream")}`);
    }
  };

  const onConfirmDeleteDream = () => {
    mutateDeleteDream(null, {
      onSuccess: (response) => {
        if (response.success) {
          toast.success(`${t("page.view_dream.dream_deleted_successfully")}`);
          closeModal();
          void router.navigate(ROUTES.MY_DREAMS);
        } else {
          toast.error(
            `${t("page.view_dream.error_deleting_dream")} ${response.message}`,
          );
        }
      },
      onError: () => {
        toast.error(t("page.view_dream.error_deleting_dream"));
      },
    });
  };

  const handlePlayDream = () => {
    emitPlayDream(socket, dream);
  };

  const handleThumbsUpDream = async () => {
    if (vote?.vote === VoteType.UPVOTE) {
      await unvoteMutation.mutateAsync();
    } else {
      await upvoteMutation.mutateAsync();
    }
    await refetchVote();
  };

  const handleThumbsDownDream = async () => {
    if (vote?.vote === VoteType.DOWNVOTE) {
      await unvoteMutation.mutateAsync();
    } else {
      await downvoteMutation.mutateAsync();
    }
    await refetchVote();
  };

  const onConfirmProcessDreamReport = async () => {
    try {
      const results = await Promise.all(
        reports.map(async (report) => {
          try {
            const data = await processReportMutateAsync({
              uuid: report.uuid,
              values: { processed: true },
            });

            return {
              uuid: report.uuid,
              success: data.success,
              message: data.message,
            };
          } catch {
            return {
              uuid: report.uuid,
              success: false,
              message: "Error processing report",
            };
          }
        }),
      );

      const allSucceeded = results.every((result) => result.success);
      const failedReports = results.filter((result) => !result.success);

      if (allSucceeded) {
        toast.success(t("page.view_dream.reports_processed_successfully"));
        closeModal();
      } else {
        failedReports.forEach((failedReport) => {
          toast.error(
            `${t("page.view_dream.error_processing_report")} ${
              failedReport.uuid
            }: ${failedReport.message}`,
          );
        });
      }

      return results;
    } catch {
      toast.error(t("page.view_dream.error_processing_reports"));
    }
  };

  /**
   * Setting api values to form. While editing, only the first load of a dream
   * fills the form: an unprocessed dream is re-fetched every few seconds, and
   * resetting on each of those would silently throw away the user's edits.
   */
  const formDreamUuidRef = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (editMode && formDreamUuidRef.current === dream?.uuid) return;
    formDreamUuidRef.current = dream?.uuid;
    resetRemoteDreamForm();
  }, [resetRemoteDreamForm, editMode, dream?.uuid]);

  if (!uuid) return <Navigate to={ROUTES.ROOT} replace />;

  /**
   * Return error if query has an error
   */
  if (isError) return <NotFound />;

  if (isDreamLoading || !dream || dream.uuid !== uuid)
    return (
      <Container>
        <Row justifyContent="center">
          <Spinner />
        </Row>
      </Container>
    );

  return (
    <React.Fragment>
      {/**
       * Confirm delete modal
       */}
      <ConfirmModal
        isOpen={activeModal === "delete"}
        onCancel={closeModal}
        onConfirm={onConfirmDeleteDream}
        isConfirming={isLoadingDeleteDreamMutation}
        title={t("page.view_dream.confirm_delete_modal_title")}
        text={
          <Text>
            {t("page.view_dream.confirm_delete_modal_body")}{" "}
            <em>
              <strong>{truncateString(dream?.name, 30)}</strong>
            </em>
          </Text>
        }
      />

      <ConfirmModal
        isOpen={activeModal === "remix"}
        onCancel={closeModal}
        onConfirm={handleRemixDream}
        isConfirming={remixDreamMutation.isPending}
        title={t("page.view_dream.remix")}
        confirmText={t("page.view_dream.remix")}
        text={<Text>{t("page.view_dream.remix_confirm")}</Text>}
      />

      {/**
       * Confirm rerun process dream modal
       */}
      <ConfirmModal
        isOpen={activeModal === "process"}
        onCancel={closeModal}
        onConfirm={onConfirmProcessDream}
        isConfirming={processDreamMutation.isPending}
        title={t("page.view_dream.confirm_process_modal_title")}
        text={
          <Text>
            {t("page.view_dream.confirm_process_modal_body")}{" "}
            <em>
              <strong>{truncateString(dream?.name, 30)}</strong>
            </em>
          </Text>
        }
      />

      {/**
       * Confirm cancel dream modal
       */}
      <ConfirmModal
        isOpen={activeModal === "cancel"}
        onCancel={closeModal}
        onConfirm={onConfirmCancelDream}
        isConfirming={cancelDreamMutation.isPending}
        title={t("page.view_dream.confirm_cancel_modal_title")}
        text={
          <Text>
            {t("page.view_dream.confirm_cancel_modal_body")}{" "}
            <em>
              <strong>{truncateString(dream?.name, 30)}</strong>
            </em>
          </Text>
        }
      />

      {/**
       * Process report dream modal
       */}
      <ConfirmModal
        isOpen={activeModal === "processReport"}
        onCancel={closeModal}
        onConfirm={onConfirmProcessDreamReport}
        isConfirming={isProcessingReport}
        title={t("page.view_dream.confirm_process_dream_report_modal_title")}
        text={
          <Text>
            {t("page.view_dream.confirm_process_dream_report_modal_body")}{" "}
            <em>
              <strong>{truncateString(dream?.name, 30)}</strong>
            </em>
          </Text>
        }
      />

      {/**
       * Report dream modal
       */}
      <ReportDreamModal
        isOpen={activeModal === "report"}
        onCancel={closeModal}
        dream={dream}
      />

      {/**
       * Client not connected modal
       */}
      <ConfirmModal
        isOpen={activeModal === "clientNotConnected"}
        onCancel={closeModal}
        onConfirm={closeModal}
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
      <Container>
        <Section id={SectionID}>
          <Row
            justifyContent="space-between"
            alignItems="center"
            flexWrap="wrap"
            pb={[2, 2, "1rem"]}
            separator
          >
            <Column flex={["1 1 200px", "1", "1"]}>
              <h2 style={{ margin: 0, height: "56px" }}>
                {t("page.view_dream.title")}
              </h2>
            </Column>

            <Column flex="1" alignSelf="flex-end" alignItems="flex-end">
              {!editMode && (
                <Row margin={0} alignItems="center">
                  <PlaylistCheckboxMenu type="dream" targetItem={dream} />
                  {!isImageDream && (
                    <>
                      <Button
                        type="button"
                        buttonType="default"
                        transparent
                        style={{ width: "3rem" }}
                        onClick={handlePlayDream}
                        data-tooltip-id="dream-play"
                      >
                        <FontAwesomeIcon icon={faPlay} />
                      </Button>
                      <Tooltip
                        id="dream-play"
                        place="bottom"
                        delayShow={TOOLTIP_DELAY_MS}
                        content={t("page.view_dream.play_dream_tooltip")}
                      />
                    </>
                  )}
                  <Button
                    type="button"
                    buttonType="default"
                    transparent
                    style={{ width: "3rem" }}
                    onClick={handleThumbsUpDream}
                    data-tooltip-id="dream-like"
                  >
                    {vote?.vote === VoteType.UPVOTE ? (
                      <span className="fa-stack fa-sm">
                        <FontAwesomeIcon icon={faCircle} className="fa-2x" />
                        <FontAwesomeIcon
                          icon={faThumbsUp}
                          className="fa-stack-1x"
                          style={{ color: "black" }}
                        />
                      </span>
                    ) : (
                      <FontAwesomeIcon icon={faThumbsUp} />
                    )}
                  </Button>
                  <Tooltip
                    id="dream-like"
                    place="bottom"
                    delayShow={TOOLTIP_DELAY_MS}
                    content={t("actions.like")}
                  />
                  <Button
                    type="button"
                    buttonType="default"
                    transparent
                    style={{ width: "3rem" }}
                    onClick={handleThumbsDownDream}
                    data-tooltip-id="dream-dislike"
                  >
                    {vote?.vote === VoteType.DOWNVOTE ? (
                      <span className="fa-stack fa-sm">
                        <FontAwesomeIcon icon={faCircle} className="fa-2x" />
                        <FontAwesomeIcon
                          icon={faThumbsDown}
                          className="fa-stack-1x"
                          style={{ color: "black" }}
                        />
                      </span>
                    ) : (
                      <FontAwesomeIcon icon={faThumbsDown} />
                    )}
                  </Button>
                  <Tooltip
                    id="dream-dislike"
                    place="bottom"
                    delayShow={TOOLTIP_DELAY_MS}
                    content={t("actions.dislike")}
                  />

                  <Button
                    type="button"
                    buttonType="default"
                    transparent
                    style={{ width: "3rem" }}
                    onClick={handleFlagButton}
                    data-tooltip-id="dream-flag"
                  >
                    {isDreamReported ? (
                      <span className="fa-stack fa-sm">
                        <FontAwesomeIcon icon={faCircle} className="fa-2x" />
                        <FontAwesomeIcon
                          icon={faFlag}
                          className="fa-stack-1x"
                          style={{ color: "black" }}
                        />
                      </span>
                    ) : (
                      <FontAwesomeIcon icon={faFlag} />
                    )}
                  </Button>
                  <Tooltip
                    id="dream-flag"
                    place="bottom"
                    delayShow={TOOLTIP_DELAY_MS}
                    content={t("components.remote_control.report")}
                  />

                  <Restricted
                    to={DREAM_PERMISSIONS.CAN_DELETE_DREAM}
                    isOwner={isOwner}
                  >
                    <Button
                      type="button"
                      buttonType="danger"
                      transparent
                      style={{ width: "3rem" }}
                      onClick={() => openModal("delete")}
                      data-tooltip-id="dream-delete"
                    >
                      <FontAwesomeIcon icon={faTrash} />
                    </Button>
                    <Tooltip
                      id="dream-delete"
                      place="bottom"
                      delayShow={TOOLTIP_DELAY_MS}
                      content={t("page.view_dream.delete_dream_tooltip")}
                    />
                  </Restricted>
                </Row>
              )}
            </Column>
          </Row>

          <FormProvider {...formMethods}>
            <form
              noValidate
              onSubmit={formMethods.handleSubmit(onSubmit, onError)}
            >
              <Row justifyContent="space-between" alignItems="center">
                {isDreamProcessing && (
                  <Column mr={[0, 2, 2]} width="50%">
                    <DreamProgress progress={jobProgress} />
                  </Column>
                )}
                <Row flex="1" justifyContent="flex-end">
                  {showEditButton && (
                    <React.Fragment>
                      {showRerunButton &&
                        (isDreamProcessing ? (
                          isCancellableDream && (
                            <React.Fragment>
                              {supportsPreviewFrame && (
                                <Button
                                  type="button"
                                  mx="2"
                                  after={<FontAwesomeIcon icon={faEye} />}
                                  isLoading={getDreamPreviewMutation.isPending}
                                  onClick={handleGetPreview}
                                >
                                  {t("page.view_dream.preview")}{" "}
                                </Button>
                              )}
                              <Button
                                type="button"
                                mx="2"
                                buttonType="danger"
                                after={<FontAwesomeIcon icon={faTimes} />}
                                isLoading={cancelDreamMutation.isPending}
                                onClick={() => openModal("cancel")}
                              >
                                {t("page.view_dream.cancel")}{" "}
                              </Button>
                            </React.Fragment>
                          )
                        ) : (
                          <>
                            <CostEstimate amountUsd={rerunCostUsd} />
                            <Button
                              type="button"
                              mx="2"
                              after={<FontAwesomeIcon icon={faGears} />}
                              isLoading={processDreamMutation.isPending}
                              onClick={() => {
                                if (guardOverBudget()) return;
                                openModal("process");
                              }}
                            >
                              {t("page.view_dream.rerun")}{" "}
                            </Button>
                          </>
                        ))}
                      <OpenInStudio project={studioProject} />
                      {!isDreamProcessing && (
                        <Restricted
                          to={DREAM_PERMISSIONS.CAN_EDIT_DREAM}
                          isOwner={isOwner}
                        >
                          <Button
                            type="button"
                            after={<FontAwesomeIcon icon={faPencil} />}
                            onClick={handleEdit}
                          >
                            {t("page.view_dream.edit")}{" "}
                          </Button>
                        </Restricted>
                      )}
                      {showRemixButton && (
                        <Button
                          type="button"
                          ml="2"
                          after={<FontAwesomeIcon icon={faCopy} />}
                          isLoading={remixDreamMutation.isPending}
                          onClick={() => openModal("remix")}
                        >
                          {t("page.view_dream.remix")}
                        </Button>
                      )}
                    </React.Fragment>
                  )}
                  {showSaveAndCancelButtons && (
                    <React.Fragment>
                      <Button
                        type="button"
                        onClick={handleCancel}
                        disabled={isLoading}
                      >
                        {t("page.view_dream.cancel")}
                      </Button>
                      <Button
                        type="submit"
                        after={<FontAwesomeIcon icon={faSave} />}
                        isLoading={isLoading}
                        ml="1rem"
                      >
                        {isLoading
                          ? t("page.view_dream.saving")
                          : t("page.view_dream.save")}
                      </Button>
                    </React.Fragment>
                  )}
                </Row>
              </Row>

              <ViewDreamInputs
                studioProject={studioProject}
                dream={displayDream}
                processingPhase={dreamProcessingPhase}
                editMode={editMode}
                // thumbnail props
                thumbnailState={thumbnail}
                isThumbnailRemoved={isThumbnailRemoved}
                handleThumbnailChange={handleThumbnailChange}
                handleRemoveThumbnail={handleRemoveThumbnail}
                onPromptValidationRequest={(validate) => {
                  validatePromptRef.current = validate;
                }}
                onPromptResetRequest={(reset) => {
                  resetPromptRef.current = reset;
                }}
              />

              {!isDreamProcessing ? (
                <React.Fragment>
                  {isDreamFailed ? (
                    <>
                      <Row>
                        <h3>Error</h3>
                      </Row>
                      <Row>
                        <ErrorTextAreaGroup>
                          <ErrorTextAreaRow>
                            <ErrorTextAreaBefore>
                              <FontAwesomeIcon icon={faExclamationCircle} />
                            </ErrorTextAreaBefore>
                            <ErrorTextArea>
                              {formattedDreamError || FALLBACK_ERROR_MESSAGE}
                            </ErrorTextArea>
                          </ErrorTextAreaRow>
                        </ErrorTextAreaGroup>
                      </Row>
                    </>
                  ) : (
                    !isImageDream && (
                      <>
                        <Row>
                          <h3>{t("page.view_dream.filmstrip")}</h3>
                        </Row>
                        <Row flexWrap="wrap">
                          <FilmstripGallery dream={displayDream} />
                        </Row>

                        <Restricted
                          to={DREAM_PERMISSIONS.CAN_VIEW_ORIGINAL_VIDEO_DREAM}
                          isOwner={isOwner}
                        >
                          <Row
                            justifyContent="space-between"
                            alignItems="center"
                          >
                            <h3>{t("page.view_dream.original_video")}</h3>
                            {editMode && (
                              <Button
                                type="button"
                                buttonType="danger"
                                onClick={handleRemoveVideo}
                              >
                                <FontAwesomeIcon icon={faTrash} />
                              </Button>
                            )}
                          </Row>
                          <Row
                            justifyContent={["center", "center", "flex-start"]}
                          >
                            <DreamVideoInput
                              dream={displayDream}
                              editMode={editMode}
                              video={video}
                              isRemoved={isVideoRemoved}
                              handleChange={handleVideoChange}
                            />
                          </Row>
                        </Restricted>
                        <Row>
                          <h3>{t("page.view_dream.video")}</h3>
                        </Row>
                        <Row
                          justifyContent={["center", "center", "flex-start"]}
                        >
                          <Video
                            controls
                            src={video?.url || displayDream?.video}
                          />
                        </Row>
                      </>
                    )
                  )}
                  {!isDreamFailed && isImageDream && (
                    <>
                      <Restricted
                        to={DREAM_PERMISSIONS.CAN_VIEW_ORIGINAL_VIDEO_DREAM}
                        isOwner={isOwner}
                      >
                        <Row justifyContent="space-between" alignItems="center">
                          <h3>{t("page.view_dream.original_image")}</h3>
                          {editMode && (
                            <Button
                              type="button"
                              buttonType="danger"
                              onClick={handleRemoveOriginalImage}
                            >
                              <FontAwesomeIcon icon={faTrash} />
                            </Button>
                          )}
                        </Row>
                        <Row
                          justifyContent={["center", "center", "flex-start"]}
                        >
                          <DreamImageInput
                            dream={displayDream}
                            editMode={editMode}
                            image={originalImage}
                            isRemoved={isOriginalImageRemoved}
                            handleChange={handleOriginalImageChange}
                          />
                        </Row>
                      </Restricted>
                      <Row>
                        <h3>{t("page.view_dream.image")}</h3>
                      </Row>
                      <Row justifyContent={["center", "center", "flex-start"]}>
                        {displayDream?.video || displayDream?.thumbnail ? (
                          <img
                            src={displayDream?.video || displayDream?.thumbnail}
                            alt={dream?.name}
                            style={{ maxWidth: "100%", height: "auto" }}
                          />
                        ) : (
                          <VideoPlaceholder>
                            <FontAwesomeIcon icon={faImage} />
                          </VideoPlaceholder>
                        )}
                      </Row>
                    </>
                  )}
                  <Row>
                    <h3>{t("page.view_dream.playlists")}</h3>
                  </Row>
                  <Row flex="auto">
                    <ItemCardList>
                      {playlistItems?.map((pi) => {
                        const playlistUUID = pi.playlist?.uuid;
                        const playlistOwnerId = pi.playlist?.user?.id;
                        const isPlaylistOwner = Boolean(
                          playlistOwnerId && user?.id === playlistOwnerId,
                        );
                        const canRemoveFromPlaylist =
                          Boolean(playlistUUID) &&
                          isAllowedTo({
                            permission:
                              PLAYLIST_PERMISSIONS.CAN_DELETE_PLAYLIST,
                            isOwner: isPlaylistOwner,
                          });

                        const tooltipId = canRemoveFromPlaylist
                          ? `remove-dream-from-playlist-${pi.id}`
                          : undefined;

                        return (
                          <React.Fragment key={pi.id}>
                            <ItemCard
                              type="playlist"
                              item={pi.playlist}
                              inline
                              size="sm"
                              onDelete={
                                canRemoveFromPlaylist
                                  ? (e: React.MouseEvent) =>
                                      handleRemoveDreamFromPlaylist(
                                        pi.id,
                                        playlistUUID,
                                      )(e)
                                  : undefined
                              }
                              deleteDisabled={
                                !canRemoveFromPlaylist ||
                                removingPlaylistItemId === pi.id
                              }
                              deleteTooltipId={tooltipId}
                            />
                            {tooltipId && (
                              <Tooltip
                                id={tooltipId}
                                place="top"
                                delayShow={TOOLTIP_DELAY_MS}
                                content={t(
                                  "page.view_dream.remove_dream_from_playlist_tooltip",
                                )}
                              />
                            )}
                          </React.Fragment>
                        );
                      })}
                    </ItemCardList>
                  </Row>
                </React.Fragment>
              ) : (
                false
              )}
            </form>
          </FormProvider>
        </Section>
      </Container>
    </React.Fragment>
  );
};

export default ViewDreamPage;
