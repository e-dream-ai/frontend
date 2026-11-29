import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Anchor, Footer, Row } from "@/components/shared";
import Container from "@/components/shared/container/container";
import Header from "@/components/shared/header/header";
import Text from "@/components/shared/text/text";
import { ROUTES } from "@infinidream/shared/constants/routes.constants";

export const ErrorPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const handleGoHome = () => navigate(ROUTES.ROOT);
  return (
    <>
      <Header />
      <Container>
        <h2>{t("page.error.title")}</h2>
        <>
          <Text>
            {t("page.error.message")},{" "}
            <Anchor onClick={handleGoHome}>{t("page.error.go_home")}</Anchor>.
          </Text>
        </>
      </Container>
      <Row mb={["180px", "120px", "100px"]} />
      <Footer />
    </>
  );
};

export default ErrorPage;
