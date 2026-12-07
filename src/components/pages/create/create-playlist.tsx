import { toast } from "react-toastify";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  faComment,
  faLink,
  faList,
  faUpload,
} from "@fortawesome/free-solid-svg-icons";
import { useCreatePlaylist } from "@infinidream/shared/api/playlist/mutation/useCreatePlaylist";
import {
  AnchorLink,
  Button,
  Checkbox,
  FileUploader,
  Input,
  Row,
  TextArea,
} from "@/components/shared";
import { Column } from "@infinidream/shared/components/row/row";
import Text from "@/components/shared/text/text";
import { ROUTES } from "@infinidream/shared/constants/routes.constants";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import router from "@/routes/router";
import type { CreatePlaylistFormValues } from "@infinidream/shared/schemas/create-playlist.schema";
import CreatePlaylistSchema from "@infinidream/shared/schemas/create-playlist.schema";
import {
  handleFileUploaderSizeError,
  handleFileUploaderTypeError,
} from "@infinidream/shared/utils/file-uploader.util";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  ALLOWED_VIDEO_TYPES,
  MAX_FILE_SIZE_MB,
} from "@infinidream/shared/constants/file.constants";
import { usePlaylistVideoUpload } from "./usePlaylistVideoUpload";
import Restricted from "@/components/shared/restricted/restricted";
import {
  DREAM_PERMISSIONS,
  PLAYLIST_PERMISSIONS,
} from "@infinidream/shared/constants/permissions.constants";
import { VideoList } from "@/components/shared/video-list/video-list";
import { UploadVideosProgress } from "@/components/shared/upload-videos-progress/upload-videos-progress";
import { Tooltip } from "react-tooltip";
import { CCBY_ID } from "@/constants/terms-of-service";
import useAuth from "@infinidream/shared/hooks/useAuth";
import { hasOptedIntoNsfw } from "@/utils/user.util";
export const CreatePlaylist: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const canMarkNsfw = hasOptedIntoNsfw(user);
  const {
    mutateAsync: mutateCreatePlaylist,
    isPending: isLoadingCreatePlaylist,
  } = useCreatePlaylist();
  const upload = usePlaylistVideoUpload();

  const isLoading =
    upload.isUploading || isLoadingCreatePlaylist || upload.isUploadingFile;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreatePlaylistFormValues>({
    resolver: zodResolver(CreatePlaylistSchema),
  });

  const onSubmit = async (data: CreatePlaylistFormValues) => {
    const response = await mutateCreatePlaylist(data).catch(() => undefined);
    const playlist = response?.success ? response.data?.playlist : undefined;
    if (!playlist) {
      toast.error(t("page.create.error_creating_playlist"));
      return;
    }
    toast.success(t("page.create.playlist_successfully_created"));

    if (upload.videos.length > 0) {
      await upload.uploadTo({
        playlistUUID: playlist.uuid,
        dreamValues: {
          nsfw: data.nsfw ?? false,
          hidden: data.hidden ?? false,
          ccbyLicense: data.ccbyLicense ?? false,
          description: data.description,
          sourceUrl: data.sourceUrl,
        },
      });
    }
    void router.navigate(`${ROUTES.VIEW_PLAYLIST}/${playlist.uuid}`);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Column>
        <Text marginY={3}>
          {/* Only creators can upload dreams here (frontend#616). */}
          <Restricted
            to={DREAM_PERMISSIONS.CAN_CREATE_DREAM}
            fallback={t("page.create.playlist_instructions_noncreator")}
          >
            {t("page.create.playlist_instructions")}
          </Restricted>
        </Text>
        <Input
          placeholder={t("page.create.playlist_name")}
          type="text"
          before={<FontAwesomeIcon icon={faList} />}
          error={errors.name?.message}
          {...register("name")}
        />

        <Restricted to={DREAM_PERMISSIONS.CAN_CREATE_DREAM}>
          <>
            {Boolean(upload.videos.length) && (
              <h3>{t("page.create.playlist_dreams")}</h3>
            )}

            <VideoList
              videos={upload.videos}
              isUploadingVideos={isLoading}
              handleDeleteVideo={upload.removeVideo}
            />
          </>

          <Row mt={4}>
            <Text>{t("page.create.upload_file")}</Text>
          </Row>
          <FileUploader
            multiple
            maxSize={MAX_FILE_SIZE_MB}
            handleChange={upload.addVideos}
            onSizeError={handleFileUploaderSizeError(t)}
            onTypeError={handleFileUploaderTypeError(t)}
            name="file"
            types={ALLOWED_VIDEO_TYPES}
          />

          <UploadVideosProgress
            isUploading={upload.isUploading}
            {...upload.progress}
          />
        </Restricted>

        <Row my={4} justifyContent="space-between">
          <Column flex="auto">
            {canMarkNsfw && (
              <Checkbox {...register("nsfw")} error={errors.nsfw?.message}>
                {t("page.create.nsfw_playlist")}
              </Checkbox>
            )}
            <Restricted to={PLAYLIST_PERMISSIONS.CAN_EDIT_VISIBILITY}>
              <Checkbox {...register("hidden")} error={errors.hidden?.message}>
                {t("page.create.hidden_playlist")}
              </Checkbox>
            </Restricted>
            <div data-tooltip-id="ccby-license">
              <Checkbox
                {...register("ccbyLicense")}
                error={errors.ccbyLicense?.message}
              >
                <Tooltip
                  id="ccby-license"
                  place="right-end"
                  content={t("page.create.ccby_license_dream_tooltip")}
                />
                {t("page.create.license_dream")}{" "}
                <AnchorLink
                  to={`${ROUTES.TERMS_OF_SERVICE}#${CCBY_ID}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t("page.create.license_dream_ccby")}
                </AnchorLink>
              </Checkbox>
            </div>
            <TextArea
              placeholder={t("page.create.dream_description")}
              before={<FontAwesomeIcon icon={faComment} />}
              error={errors.description?.message}
              {...register("description")}
            />
            <Input
              placeholder={t("page.create.dream_source_url")}
              type="text"
              before={<FontAwesomeIcon icon={faLink} />}
              error={errors.sourceUrl?.message}
              {...register("sourceUrl")}
            />
          </Column>
        </Row>
        <Row justifyContent="flex-end">
          <Button
            isLoading={isLoading}
            after={<FontAwesomeIcon icon={faUpload} />}
          >
            {isLoading ? t("page.create.creating") : t("page.create.create")}
          </Button>
        </Row>

        <Row my={4}>
          <Text>
            {t("page.create.content_policy")} {""}
            <AnchorLink
              style={{ textDecoration: "underline" }}
              to={ROUTES.TERMS_OF_SERVICE}
            >
              {t("page.create.terms_of_service")}
            </AnchorLink>
            .
          </Text>
        </Row>
      </Column>
    </form>
  );
};
