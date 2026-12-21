import router from "@/routes/router";
import { readReturnTo } from "@/utils/return-to.util";
import useLogin from "@/api/auth/useLogin";
import Container from "@/components/shared/container/container";
import { Section } from "@/components/shared/section/section";
import {
  AnchorLink,
  AuthAlert,
  AuthCard,
  AuthFooterLinks,
  Button,
  Input,
  Row,
} from "@/components/shared";
// import InputPassword from "@/components/shared/input-password/input-password";
import { useAuth } from "@infinidream/shared/hooks/useAuth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import type {
  LoginFormValues,
  MagicLoginFormValues,
} from "@/schemas/login.schema";
import { LoginSchema, MagicLoginSchema } from "@/schemas/login.schema";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEnvelope /* , faLock */ } from "@fortawesome/free-solid-svg-icons";
import { ROUTES } from "@infinidream/shared/constants/routes.constants";
// import useModal from "@/hooks/useModal";
// import { ModalsKeys } from "@/constants/modal.constants";
import useMagic from "@/api/auth/useMagic";
import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import type { AuthErrorInfo } from "@/utils/auth-error.util";
import { classifyAuthError, extractAuthError } from "@/utils/auth-error.util";

type SubmitType = "login" | "magic";

const SECTION_ID = "login";

export const LoginPage: React.FC = () => {
  const { t } = useTranslation();
  // const { showModal } = useModal();
  const { login } = useAuth();

  const [authError, setAuthError] = useState<AuthErrorInfo | null>(null);

  const {
    formState: { errors, isValid, isDirty },
    reset,
    register,
    handleSubmit,
    clearErrors,
    setError,
  } = useForm<MagicLoginFormValues>({
    resolver: zodResolver(MagicLoginSchema),
  });

  const { mutate, isPending: isLoading } = useLogin();
  const { mutate: mutateMagic, isPending: isMagicLoading } = useMagic();

  // const handleOpenForgotPasswordModal = () => {
  //   showModal(ModalsKeys.FORGOT_PASSWORD_MODAL);
  // };

  const onSubmit =
    (submitType: SubmitType) =>
    async (data: LoginFormValues | MagicLoginFormValues) => {
      clearErrors();
      setAuthError(null);
      const schema = submitType === "login" ? LoginSchema : MagicLoginSchema;

      const result = schema.safeParse(data);

      if (!result.success) {
        result.error.issues.forEach((issue) => {
          setError(issue.path.join(".") as keyof MagicLoginFormValues, {
            type: "manual",
            message: issue.message,
          });
        });
        return;
      }

      if (submitType === "login" && "password" in data) {
        handleLogin(data.email, data.password);
      } else {
        void handleMagicLogin(data.email);
      }
    };

  const handleLogin = (email: string, password: string) => {
    mutate(
      { email, password },
      {
        onSuccess: (data) => {
          if (data.success) {
            const user = data.data!.user;
            login(user);
            toast.success(
              `${t("page.login.welcome_user", {
                username: user.name ?? user.email,
              })}.`,
            );
            reset();
            if (!readReturnTo()) void router.navigate(ROUTES.PLAYLISTS);
          } else {
            setAuthError(
              classifyAuthError(data.errorCode, data.retryAfterSeconds),
            );
          }
        },
        onError: (error) => {
          const { errorCode, retryAfterSeconds } = extractAuthError(error);
          setAuthError(classifyAuthError(errorCode, retryAfterSeconds));
        },
      },
    );
  };

  const handleMagicLogin = async (email: string) => {
    mutateMagic(
      { email },
      {
        onSuccess: (data) => {
          if (data.success) {
            toast.success(t("page.login.email_code_sent"));
            reset();
            void router.navigate(ROUTES.MAGIC, {
              state: {
                email,
                codeSentAt: Date.now(),
              },
            });
          } else {
            setAuthError(
              classifyAuthError(data.errorCode, data.retryAfterSeconds),
            );
          }
        },
        onError: (error) => {
          const { errorCode, retryAfterSeconds } = extractAuthError(error);
          setAuthError(classifyAuthError(errorCode, retryAfterSeconds));
        },
      },
    );
  };

  return (
    <Container>
      <Section id={SECTION_ID}>
        <AuthCard
          title={t("page.login.title")}
          subtitle={t("page.login.subtitle")}
        >
          <form onSubmit={handleSubmit(onSubmit("magic"))}>
            <Input
              placeholder={t("page.login.email")}
              type="email"
              autoComplete="email"
              autoFocus
              before={<FontAwesomeIcon icon={faEnvelope} />}
              error={errors.email?.message}
              {...register("email")}
            />
            {/* <InputPassword
              placeholder={t("page.login.password")}
              before={<FontAwesomeIcon icon={faLock} />}
              error={errors.password?.message}
              {...register("password")}
            /> */}

            <AnimatePresence mode="wait" initial={false}>
              {authError && (
                <AuthAlert
                  key={authError.kind}
                  variant={authError.variant}
                  title={t(authError.titleKey)}
                >
                  {t(authError.messageKey, {
                    seconds: authError.retryAfterSeconds,
                  })}
                </AuthAlert>
              )}
            </AnimatePresence>

            {/* <Row flex="auto">
              <Button
                onClick={handleSubmit(onSubmit("login"))}
                isLoading={isLoading}
                disabled={isMagicLoading}
              >
                {t("page.login.login")}
              </Button>
            </Row> */}

            {/* <Row flex="auto" justifyContent="center">
              {t("page.login.or")}
            </Row> */}

            <Row flex="auto">
              <Button
                type="submit"
                className={
                  isValid && isDirty ? "auth-cta is-ready" : "auth-cta"
                }
                isLoading={isMagicLoading}
                disabled={isLoading}
              >
                {t("page.login.magic_login")}
              </Button>
            </Row>

            <AuthFooterLinks>
              <AnchorLink to={ROUTES.SIGNUP}>
                {t("page.login.dont_have_account")}
              </AnchorLink>
            </AuthFooterLinks>
          </form>
        </AuthCard>
      </Section>
    </Container>
  );
};
