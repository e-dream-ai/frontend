import { yupResolver } from "@hookform/resolvers/yup";
import queryClient from "@infinidream/shared/api/query-client";
import { useUpdateUser } from "@/api/user/mutation/useUpdateUser";
import { useUpdateUserAvatar } from "@/api/user/mutation/useUpdateUserAvatar";
import { PROFILE_PERMISSIONS } from "@infinidream/shared/constants/permissions.constants";
import { ROLES_NAMES } from "@infinidream/shared/constants/role.constants";
import useAuth from "@infinidream/shared/hooks/useAuth";
import { useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import ProfileSchema, {
  ProfileFormRequest,
  ProfileFormValues,
} from "@/schemas/profile.schema";
import { useTheme } from "styled-components";
import { User } from "@infinidream/shared/types/auth.types";
import { HandleChangeFile, MultiMediaState } from "@/types/media.types";
import { AvatarUploader } from "../avatar-uploader/avatar-uploader";
import { Button } from "@infinidream/shared/components/button/button";
import Input from "../input/input";
import Restricted from "../restricted/restricted";
import { Column, Row } from "@infinidream/shared/components/row/row";
import TextArea from "../text-area/text-area";
import Text from "../text/text";
import { Avatar } from "@infinidream/shared/components/avatar/avatar";
import { DeleteAccount } from "@/components/shared/delete-account/delete-account";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faAlignJustify,
  faCalendar,
  faCoins,
  faDollarSign,
  faEnvelope,
  faHardDrive,
  faInfinity,
  faKey,
  faPencil,
  faSave,
  faShield,
  faUnlock,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import {
  formatRoleName,
  getUserEmail,
  getUserName,
  isAdmin,
} from "@/utils/user.util";
import Select from "@/components/shared/select/select";
import { useRoles } from "@/api/user/query/useRoles";
import { useImage } from "@infinidream/shared/hooks/useImage";
import { NSFW, getNsfwOptions } from "@/constants/select.constants";
import usePermission from "@infinidream/shared/hooks/usePermission";
import { formatDateToYYYYMMDD } from "@/utils/date.util";
import { FORMAT } from "@infinidream/shared/constants/moment.constants";
import moment from "moment";
import {
  DAILY_QUOTA_MODE,
  DEFAULT_DAILY_QUOTA_USD,
  ENABLE_CREATING_PROPRIETARY_DREAMS,
  ENABLE_MARKETING_EMAILS,
  filterDailyQuotaModeOption,
  filterEnableCreatingProprietaryDreamsOption,
  filterMarketingEmailOption,
  getDailyQuotaModeOptions,
  getEnableCreatingProprietaryDreamsOptions,
  getEnableMarketingEmailsOptions,
} from "@/constants/user.constants";
import { bytesToGB, GBToBytes } from "@/utils/file.util";
import { toFixedNumber } from "@/utils/number.util";
import ApiKeyCard from "../apikey-card/ApiKeyCard";
import { ProviderKeyCard } from "../provider-key-card/provider-key-card";
import { CreditsMeter } from "@infinidream/shared/components/credits-meter/credits-meter";
import router from "@/routes/router";
import { ROUTES } from "@infinidream/shared/constants/routes.constants";
import { joinPaths } from "@infinidream/shared/utils/router.util";
import { filterNsfwOption } from "@/utils/select.util";
import { userKeys } from "@infinidream/shared/api/user/user.keys";

type ProfileDetailsProps = {
  user?: Omit<User, "token">;
  showApiKeyCard?: boolean;
};

const ProfileDetails: React.FC<ProfileDetailsProps> = ({
  user,
  showApiKeyCard,
}) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const { user: authUser } = useAuth();

  const isOwner: boolean = useMemo(
    () => user?.id === authUser?.id,
    [user, authUser],
  );

  const allowedViewRestrictedInfo = usePermission({
    permission: PROFILE_PERMISSIONS.CAN_VIEW_RESTRICTED_INFO,
    isOwner,
  });

  const avatarUrl = useImage(user?.avatar, {
    width: 400,
    fit: "cover",
  });

  const handleNavigateDreams = () => {
    const path = `/${joinPaths([
      ROUTES.PROFILE,
      user?.uuid ?? "",
      ROUTES.USER_FEED,
    ])}`;
    router.navigate(path);
  };

  const nsfwOption = filterNsfwOption(user?.nsfw, t);
  const marketingEmailsOption = filterMarketingEmailOption(
    user?.enableMarketingEmails,
    t,
  );
  const proprietaryDreamsOption = filterEnableCreatingProprietaryDreamsOption(
    user?.enableCreatingProprietaryDreams,
    t,
  );

  return (
    <Row flexWrap="wrap" justifyContent="space-between">
      <Column flex={["0 0 100%", "0 0 50%", "0 0 30%"]} alignItems="center">
        <Avatar size="lg" url={avatarUrl} />

        <Button
          mt="3"
          buttonType="tertiary"
          size="sm"
          onClick={handleNavigateDreams}
        >
          {t("components.profile_card.view_dreams")}
        </Button>

        {showApiKeyCard && (
          <Row
            mt={["3", "5"]}
            width="100%"
            justifyContent="center"
            display={["none", "none", "flex"]}
          >
            <ApiKeyCard user={user} />
          </Row>
        )}
      </Column>

      <Column flex={["0 0 100%", "0 0 50%", "0 0 34%"]} mt={["3rem", 0, 0]}>
        <Input
          disabled
          placeholder={t("components.profile_card.name")}
          type="text"
          before={<FontAwesomeIcon icon={faUser} />}
          value={getUserName(user) ?? "-"}
          name="profile-name"
        />

        <Select
          isDisabled
          placeholder={t("components.profile_card.role")}
          before={<FontAwesomeIcon icon={faKey} />}
          value={
            user?.role
              ? {
                  label: t(ROLES_NAMES[user.role.name ?? ""]) ?? "-",
                  value: user.role.id,
                }
              : undefined
          }
          name="profile-role"
        />

        <TextArea
          linkify
          disabled
          placeholder={t("components.profile_card.description")}
          before={<FontAwesomeIcon icon={faAlignJustify} />}
          value={
            user?.description ?? t("components.profile_card.no_description")
          }
          name="profile-description"
        />

        <Restricted to={PROFILE_PERMISSIONS.CAN_VIEW_QUOTA}>
          <Input
            disabled
            placeholder={t("components.profile_card.quota")}
            type="text"
            before={<FontAwesomeIcon icon={faHardDrive} />}
            value={
              user?.quota
                ? `${toFixedNumber(bytesToGB(user.quota), 2)} ${t("units.gb")}`
                : "-"
            }
            name="profile-quota"
          />
        </Restricted>

        {allowedViewRestrictedInfo && (
          <>
            <Input
              disabled
              placeholder={t("components.profile_card.email")}
              type="text"
              before={<span>@</span>}
              value={getUserEmail(user) ?? "-"}
              name="profile-email"
            />

            <Input
              disabled
              placeholder={t("components.profile_card.signup_code")}
              type="text"
              value={user?.signupInvite?.code ?? "-"}
              name="profile-signup-code"
            />

            <Input
              disabled
              placeholder={t("components.profile_card.created_at")}
              type="text"
              before={<FontAwesomeIcon icon={faCalendar} />}
              value={
                user?.created_at ? moment(user.created_at).format(FORMAT) : "-"
              }
              name="profile-created-at"
            />

            <Input
              disabled
              placeholder={t("components.profile_card.last_login")}
              type="text"
              before={<FontAwesomeIcon icon={faCalendar} />}
              value={
                user?.last_login_at
                  ? formatDateToYYYYMMDD(new Date(user.last_login_at))
                  : "-"
              }
              name="profile-last-login"
            />

            <Row my={3}>
              <Text
                fontSize="1rem"
                color={theme.textPrimaryColor}
                style={{ textTransform: "uppercase", fontStyle: "italic" }}
              >
                {t("components.profile_card.settings")}
              </Text>
            </Row>

            <Select
              isDisabled
              placeholder={t("components.profile_card.nsfw_tooltip")}
              before={<FontAwesomeIcon icon={faShield} />}
              value={nsfwOption}
              name="profile-nsfw"
            />

            <Select
              isDisabled
              placeholder={t("components.profile_card.marketing_emails")}
              before={<FontAwesomeIcon icon={faEnvelope} />}
              value={marketingEmailsOption}
              name="profile-marketing-emails"
            />

            <Select
              isDisabled
              placeholder={t(
                "components.profile_card.enable_creating_proprietary_dreams",
              )}
              before={<FontAwesomeIcon icon={faUnlock} />}
              value={proprietaryDreamsOption}
              name="profile-proprietary-dreams"
            />
          </>
        )}
      </Column>

      {showApiKeyCard && (
        <Restricted to={PROFILE_PERMISSIONS.CAN_MANAGE_PROVIDER_KEY}>
          <Column
            flex={["0 0 100%", "0 0 100%", "0 0 28%"]}
            mt={["3rem", "3rem", 0]}
          >
            <CreditsMeter user={user} />
            <Row mt="4" width="100%">
              <ProviderKeyCard />
            </Row>
          </Column>
        </Restricted>
      )}

      {showApiKeyCard && (
        <Row
          mt="2"
          width="100%"
          justifyContent="flex-start"
          display={["flex", "none", "none"]}
        >
          <ApiKeyCard user={user} />
        </Row>
      )}
    </Row>
  );
};

type ProfileFormProps = {
  user?: User;
  onDisableEditMode: () => void;
};

const ProfileForm: React.FC<ProfileFormProps> = ({
  user,
  onDisableEditMode,
}) => {
  const { t } = useTranslation();
  const { user: authUser, authenticateUser } = useAuth();
  const theme = useTheme();
  const isUserAdmin = useMemo(() => isAdmin(authUser as User), [authUser]);
  const [roleSearch, setRoleSearch] = useState<string>("");

  const { isPending: isLoadingUpdateUser, mutate: mutateUpdateUser } =
    useUpdateUser({ uuid: user?.uuid });
  const { isPending: isLoadingUpdateAvatar, mutate: mutateUpdateAvatar } =
    useUpdateUserAvatar({ uuid: user?.uuid });

  const { data: rolesData, isPending: isRolesLoading } = useRoles({
    search: roleSearch,
  });

  const rolesOptions = (rolesData?.data?.roles ?? [])
    .filter((role) => role.name)
    .map((role) => ({
      label: formatRoleName(role?.name),
      value: role?.id,
    }));

  const isLoading = isLoadingUpdateUser || isLoadingUpdateAvatar;
  const [avatar, setAvatar] = useState<MultiMediaState>();

  const avatarUrl = useImage(user?.avatar, {
    width: 400,
    fit: "cover",
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    control,
  } = useForm<ProfileFormValues>({
    resolver: yupResolver(ProfileSchema),
    values: {
      name: user?.name ?? "",
      description: user?.description ?? "",
      role: user?.role
        ? {
            value: user.role?.id,
            label: formatRoleName(user?.role?.name),
          }
        : {},
      nsfw: filterNsfwOption(user?.nsfw, t),
      enableMarketingEmails: filterMarketingEmailOption(
        user?.enableMarketingEmails,
        t,
      ),
      enableCreatingProprietaryDreams:
        filterEnableCreatingProprietaryDreamsOption(
          user?.enableCreatingProprietaryDreams,
          t,
        ),
      quota: user?.quota ? toFixedNumber(bytesToGB(user.quota), 2) : 0,
      providerCreditsUsd:
        user?.providerCreditsUsd != null
          ? toFixedNumber(Number(user.providerCreditsUsd), 4)
          : 0,
      dailyQuotaUsd:
        user?.dailyQuotaUsd != null
          ? toFixedNumber(Number(user.dailyQuotaUsd), 4)
          : DEFAULT_DAILY_QUOTA_USD,
      dailyQuotaUnlimited: filterDailyQuotaModeOption(
        user?.dailyQuotaUsd == null,
        t,
      ),
    },
  });

  const dailyQuotaMode = useWatch({ control, name: "dailyQuotaUnlimited" });
  const isDailyQuotaUnlimited =
    dailyQuotaMode?.value === DAILY_QUOTA_MODE.UNLIMITED;

  const handleAvatarChange: HandleChangeFile = (files) => {
    if (files instanceof FileList) {
      return;
    } else {
      setAvatar({ file: files, url: URL.createObjectURL(files) });
    }
  };

  const handleMutateUpdateAvatar = (formData: ProfileFormValues) => {
    if (avatar?.file) {
      mutateUpdateAvatar(
        { file: avatar?.file as Blob },
        {
          onSuccess: (response) => {
            if (response.success) {
              handleMutateUpdateUser(formData);
            } else {
              toast.error(
                `${t("components.profile_card.error_updating_profile")} ${
                  response.message
                }`,
              );
            }
          },
          onError: () => {
            toast.error(t("components.profile_card.error_updating_profile"));
          },
        },
      );
    } else {
      handleMutateUpdateUser(formData);
    }
  };

  const handleMutateUpdateUser = (formData: ProfileFormValues) => {
    const data: ProfileFormRequest = {
      name: formData?.name,
      description: formData?.description,
      role: formData?.role?.value,
      nsfw: formData?.nsfw.value === NSFW.TRUE,
      enableMarketingEmails:
        formData?.enableMarketingEmails.value === ENABLE_MARKETING_EMAILS.TRUE,
      enableCreatingProprietaryDreams:
        formData?.enableCreatingProprietaryDreams.value ===
        ENABLE_CREATING_PROPRIETARY_DREAMS.TRUE,
      quota:
        formData?.quota !== undefined
          ? Math.round(GBToBytes(formData.quota))
          : undefined,
    };

    if (isUserAdmin) {
      data.dailyQuotaUsd = isDailyQuotaUnlimited
        ? null
        : formData.dailyQuotaUsd;
      if (!isDailyQuotaUnlimited) {
        data.providerCreditsUsd = formData.providerCreditsUsd;
      }
    } else {
      delete data.quota;
      delete data.enableCreatingProprietaryDreams;
    }

    mutateUpdateUser(data, {
      onSuccess: async (response) => {
        if (response.success) {
          await queryClient.refetchQueries({
            queryKey: userKeys.detail(user?.uuid),
          });

          if (authUser?.id === user?.id) {
            await authenticateUser();
          }

          toast.success(
            `${t("components.profile_card.profile_successfully_updated")}`,
          );
          setAvatar(undefined);
          onDisableEditMode();
          reset();
        } else {
          toast.error(
            `${t("components.profile_card.error_updating_profile")} ${
              response.message
            }`,
          );
        }
      },
      onError: () => {
        toast.error(t("components.profile_card.error_updating_profile"));
      },
    });
  };

  const onSubmit = (formData: ProfileFormValues) => {
    handleMutateUpdateAvatar(formData);
  };

  return (
    <form id="profile-form" onSubmit={handleSubmit(onSubmit)}>
      <Row justifyContent="flex-end">
        <Button
          type="button"
          mr="1rem"
          disabled={isLoading}
          onClick={onDisableEditMode}
        >
          {t("components.profile_card.cancel")}
        </Button>
        <Button
          type="submit"
          isLoading={isLoading}
          after={<FontAwesomeIcon icon={faSave} />}
        >
          {t("components.profile_card.save")}
        </Button>
      </Row>
      <Row mb="2rem" flexWrap="wrap">
        <Column flex={["0 0 100%", "0 0 50%"]} alignItems="center" mb={4}>
          <AvatarUploader
            handleChange={handleAvatarChange}
            src={avatar?.url ? avatar?.url : avatarUrl}
          />
        </Column>
        <Column flex={["0 0 100%", "0 0 50%"]}>
          <Input
            placeholder={t("components.profile_card.name")}
            type="text"
            before={<FontAwesomeIcon icon={faUser} />}
            error={errors.name?.message}
            {...register("name")}
          />
          <Restricted to={PROFILE_PERMISSIONS.CAN_EDIT_ROLE}>
            <Controller
              name="role"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  placeholder={t("components.profile_card.role")}
                  isLoading={isRolesLoading}
                  before={<FontAwesomeIcon icon={faKey} />}
                  options={rolesOptions}
                  onInputChange={(newValue) => setRoleSearch(newValue)}
                />
              )}
            />
          </Restricted>

          <TextArea
            placeholder={t("components.profile_card.description")}
            before={<FontAwesomeIcon icon={faAlignJustify} />}
            error={errors.description?.message}
            {...register("description")}
          />

          <Restricted to={PROFILE_PERMISSIONS.CAN_VIEW_QUOTA}>
            <Input
              placeholder={t("components.profile_card.quota_placeholder")}
              type="text"
              before={<FontAwesomeIcon icon={faHardDrive} />}
              error={errors.quota?.message}
              {...register("quota")}
            />
          </Restricted>

          {isUserAdmin && (
            <>
              <Row my={3}>
                <Text
                  fontSize="1rem"
                  color={theme.textPrimaryColor}
                  style={{ textTransform: "uppercase", fontStyle: "italic" }}
                >
                  {t("components.profile_card.credits")}
                </Text>
              </Row>

              <Input
                disabled={isDailyQuotaUnlimited}
                placeholder={t(
                  "components.profile_card.current_credits_placeholder",
                )}
                type="text"
                before={<FontAwesomeIcon icon={faCoins} />}
                error={errors.providerCreditsUsd?.message}
                {...register("providerCreditsUsd")}
              />

              {isDailyQuotaUnlimited && (
                <Text fontSize="0.8rem" color={theme.textSecondaryColor} mb={2}>
                  {t("components.profile_card.current_credits_unlimited_hint")}
                </Text>
              )}

              <Controller
                name="dailyQuotaUnlimited"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    placeholder={t(
                      "components.profile_card.daily_credit_limit",
                    )}
                    before={<FontAwesomeIcon icon={faInfinity} />}
                    options={getDailyQuotaModeOptions(t)}
                  />
                )}
              />

              {!isDailyQuotaUnlimited && (
                <Input
                  placeholder={t(
                    "components.profile_card.daily_credit_limit_placeholder",
                  )}
                  type="text"
                  before={<FontAwesomeIcon icon={faDollarSign} />}
                  error={errors.dailyQuotaUsd?.message}
                  {...register("dailyQuotaUsd")}
                />
              )}
            </>
          )}

          <Row my={3}>
            <Text
              fontSize="1rem"
              color={theme.textPrimaryColor}
              style={{ textTransform: "uppercase", fontStyle: "italic" }}
            >
              {t("components.profile_card.settings")}
            </Text>
          </Row>

          <Controller
            name="nsfw"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                placeholder={t("components.profile_card.nsfw_tooltip")}
                before={<FontAwesomeIcon icon={faShield} />}
                options={getNsfwOptions(t)}
              />
            )}
          />

          <Controller
            name="enableMarketingEmails"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                placeholder={t("components.profile_card.marketing_emails")}
                before={<FontAwesomeIcon icon={faEnvelope} />}
                options={getEnableMarketingEmailsOptions(t)}
              />
            )}
          />

          {isUserAdmin && (
            <Controller
              name="enableCreatingProprietaryDreams"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  placeholder={t(
                    "components.profile_card.enable_creating_proprietary_dreams",
                  )}
                  before={<FontAwesomeIcon icon={faUnlock} />}
                  options={getEnableCreatingProprietaryDreamsOptions(t)}
                />
              )}
            />
          )}
        </Column>
      </Row>
    </form>
  );
};

type ProfileCardProps = {
  user?: Omit<User, "token">;
  showApiKeyCard?: boolean;
};

export const ProfileCard: React.FC<ProfileCardProps> = ({
  user,
  showApiKeyCard,
}) => {
  const { t } = useTranslation();
  const { user: authUser } = useAuth();
  const [editMode, setEditMode] = useState<boolean>(false);

  const onEnableEditMode = () => setEditMode(true);
  const onDisableEditMode = () => setEditMode(false);

  return (
    <>
      <Row mb="2rem">
        <Column flex="auto">
          {!editMode && (
            <Restricted
              to={PROFILE_PERMISSIONS.CAN_EDIT_PROFILE}
              isOwner={authUser?.id === user?.id}
            >
              <Row
                justifyContent="flex-end"
                alignItems="center"
                flexWrap="wrap"
                gridGap="0.75rem"
              >
                <Button
                  size="md"
                  onClick={onEnableEditMode}
                  after={<FontAwesomeIcon icon={faPencil} />}
                >
                  {t("components.profile_card.edit_profile")}
                </Button>
              </Row>
            </Restricted>
          )}
          <Row flexWrap="wrap">
            <Column flex={["0 0 100%", "0 0 100%"]}>
              {editMode ? (
                <ProfileForm
                  user={user}
                  onDisableEditMode={onDisableEditMode}
                />
              ) : (
                <ProfileDetails user={user} showApiKeyCard={showApiKeyCard} />
              )}
            </Column>
          </Row>
          {!editMode && authUser && authUser.id === user?.id && (
            <Restricted
              to={PROFILE_PERMISSIONS.CAN_EDIT_PROFILE}
              isOwner={authUser?.id === user?.id}
            >
              <Row justifyContent="flex-end" mt="2rem">
                <DeleteAccount />
              </Row>
            </Restricted>
          )}
        </Column>
      </Row>
    </>
  );
};
