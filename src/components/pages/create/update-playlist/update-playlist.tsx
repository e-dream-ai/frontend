import {
  Button,
  FileUploader,
  Row,
  Text,
  Column,
  AnchorLink,
  Checkbox,
  TextArea,
  Input,
} from "@/components/shared";
import { UploadVideosProgress } from "@/components/shared/upload-videos-progress/upload-videos-progress";
import { VideoList } from "@/components/shared/video-list/video-list";
import {
  ALLOWED_VIDEO_TYPES,
  MAX_FILE_SIZE_MB,
} from "@infinidream/shared/constants/file.constants";
import { useTranslation } from "react-i18next";
import { usePlaylistState } from "./usePlaylistState";
import { usePlaylistVideoUpload } from "../usePlaylistVideoUpload";
import router from "@/routes/router";
import {
  handleFileUploaderSizeError,
  handleFileUploaderTypeError,
} from "@infinidream/shared/utils/file-uploader.util";
import type { UpdateVideoPlaylistFormOutput } from "@/schemas/update-video-playlist.schema";
import { UpdateVideoPlaylistSchema } from "@/schemas/update-video-playlist.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller } from "react-hook-form";
import { toast } from "react-toastify";
import Select from "@/components/shared/select/select";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faComment,
  faLink,
  faList,
  faUpload,
} from "@fortawesome/free-solid-svg-icons";
import { ROUTES } from "@infinidream/shared/constants/routes.constants";
import { CCBY_ID } from "@/constants/terms-of-service";
import Restricted from "@/components/shared/restricted/restricted";
import { DREAM_PERMISSIONS } from "@infinidream/shared/constants/permissions.constants";
import useAuth from "@infinidream/shared/hooks/useAuth";
import { hasOptedIntoNsfw } from "@/utils/user.util";

export const UpdatePlaylist: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const canMarkNsfw = hasOptedIntoNsfw(user);

  const {
    handleSubmit,
    formState: { errors },
    control,
    setValue,
    register,
  } = useForm({
    resolver: zodResolver(UpdateVideoPlaylistSchema),
  });

  const {
    playlist,
    playlistsOptions,
    isPlaylistsLoading,
    selectPlaylist,
    setPlaylistSearch,
  } = usePlaylistState({ setValue });

  const upload = usePlaylistVideoUpload();

  const onSubmit = async ({
    playlist: selectedPlaylist,
    ...dreamValues
  }: UpdateVideoPlaylistFormOutput) => {
    if (upload.videos.length === 0) return;

    const playlistUUID = selectedPlaylist.value;
    try {
      await upload.uploadTo({
        playlistUUID,
        dreamValues,
        existingItems: playlist?.items,
      });
      void router.navigate(`${ROUTES.VIEW_PLAYLIST}/${playlistUUID}`);
    } catch {
      toast.error(t("components.update_playlist.error_updating_playlist"));
    }
  };

  return (
    <>
      <form style={{ minWidth: "320px" }} onSubmit={handleSubmit(onSubmit)}>
        <Column>
          <Text marginY={3}>
            {t("components.update_playlist.update_playlist_instructions")}
          </Text>
          <Controller
            name="playlist"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                placeholder={t("components.update_playlist.playlist")}
                isLoading={isPlaylistsLoading}
                before={<FontAwesomeIcon icon={faList} />}
                options={playlistsOptions}
                onInputChange={(newValue) => setPlaylistSearch(newValue)}
                onChange={selectPlaylist}
                error={errors.playlist?.message}
                isDisabled={upload.isUploading}
              />
            )}
          />

          <Row mt={4}>
            <Text>{t("components.update_playlist.upload_file")}</Text>
          </Row>

          <VideoList
            videos={upload.videos}
            isUploadingVideos={upload.isUploadingFile}
            handleDeleteVideo={upload.removeVideo}
          />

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

          <Row my={4} justifyContent="space-between">
            <Column flex="auto">
              {canMarkNsfw && (
                <Checkbox {...register("nsfw")} error={errors.nsfw?.message}>
                  {t("page.create.nsfw_dream")}
                </Checkbox>
              )}
              <Restricted to={DREAM_PERMISSIONS.CAN_EDIT_VISIBILITY}>
                <Checkbox
                  {...register("hidden")}
                  error={errors.hidden?.message}
                >
                  {t("page.create.hidden_dream")}
                </Checkbox>
              </Restricted>
              <div data-tooltip-id="ccby-license">
                <Checkbox
                  {...register("ccbyLicense")}
                  error={errors.ccbyLicense?.message}
                >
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
              type="submit"
              after={<FontAwesomeIcon icon={faUpload} />}
              isLoading={upload.isUploadingFile || upload.isUploading}
              disabled={!upload.videos.length}
            >
              {upload.isUploadingFile
                ? t("components.update_playlist.adding")
                : t("components.update_playlist.add")}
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
    </>
  );
};
