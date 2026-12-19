import { Anchor, AnchorLink, Column, Row, Text } from "@/components/shared";
import { ROUTES } from "@infinidream/shared/constants/routes.constants";
import { useTranslation } from "react-i18next";
import { FooterCol, FooterRow, StyledFooter } from "./footer.styled";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBluesky,
  faDiscord,
  faFacebookF,
  faGithub,
  faPatreon,
  faTwitter,
} from "@fortawesome/free-brands-svg-icons";
import { faCircle } from "@fortawesome/free-solid-svg-icons";
import { useTheme } from "styled-components";

const COMMITS_URL = "https://github.com/e-dream-ai/frontend/commits";

const FooterIcons: React.FC = () => (
  <>
    <Anchor
      type="secondary"
      href="https://www.patreon.com/c/Infinidream"
      target="_blank"
    >
      <span className="fa-stack fa-lg --fa-li-margin">
        <FontAwesomeIcon icon={faCircle} className="fa-2x" />
        <FontAwesomeIcon
          icon={faPatreon}
          className="fa-stack-1x fa-inverse reverse"
        />
      </span>
    </Anchor>
    <Anchor
      type="secondary"
      href="https://x.com/infinidream_ai"
      target="_blank"
    >
      <span className="fa-stack fa-lg">
        <FontAwesomeIcon icon={faCircle} className="fa-2x" />
        <FontAwesomeIcon
          icon={faTwitter}
          className="fa-stack-1x fa-inverse reverse"
        />
      </span>
    </Anchor>
    <Anchor
      type="secondary"
      href="https://discord.gg/x42WkXwwWG"
      target="_blank"
    >
      <span className="fa-stack fa-lg">
        <FontAwesomeIcon icon={faCircle} className="fa-2x" />
        <FontAwesomeIcon
          icon={faDiscord}
          className="fa-stack-1x fa-inverse reverse"
        />
      </span>
    </Anchor>
    <Anchor
      type="secondary"
      href="https://github.com/e-dream-ai"
      target="_blank"
      rel="noreferrer"
    >
      <span className="fa-stack fa-lg">
        <FontAwesomeIcon icon={faCircle} className="fa-2x" />
        <FontAwesomeIcon
          icon={faGithub}
          className="fa-stack-1x fa-inverse reverse"
        />
      </span>
    </Anchor>
    <Anchor
      type="secondary"
      href="https://www.facebook.com/groups/infinidreamai"
      target="_blank"
    >
      <span className="fa-stack fa-lg">
        <FontAwesomeIcon icon={faCircle} className="fa-2x" />
        <FontAwesomeIcon
          icon={faFacebookF}
          className="fa-stack-1x fa-inverse reverse"
        />
      </span>
    </Anchor>
    <Anchor
      type="secondary"
      href="https://bsky.app/profile/infinidream.ai"
      target="_blank"
    >
      <span className="fa-stack fa-lg">
        <FontAwesomeIcon icon={faCircle} className="fa-2x" />
        <FontAwesomeIcon
          icon={faBluesky}
          className="fa-stack-1x fa-inverse reverse"
        />
      </span>
    </Anchor>
  </>
);

const BuildVersion: React.FC = () => {
  const branch = import.meta.env.VITE_BRANCH;
  // Local and preview builds can be on a branch that is not on GitHub.
  const linkedBranch = branch === "stage" ? "stage" : "main";

  return (
    <Anchor
      type="secondary"
      href={`${COMMITS_URL}/${linkedBranch}/`}
      target="_blank"
      rel="noreferrer"
    >
      {import.meta.env.VITE_COMMIT_REF || ""} {branch || ""}{" "}
      {import.meta.env.VITE_BUILD_DATE || ""}
    </Anchor>
  );
};

export const Footer: React.FC = () => {
  const { t } = useTranslation();
  const theme = useTheme();

  return (
    <StyledFooter id="footer">
      <FooterRow>
        <FooterCol>
          <div>
            <AnchorLink type="secondary" to={ROUTES.TERMS_OF_SERVICE}>
              {t("footer.terms_of_service")}
            </AnchorLink>
          </div>
          <div>
            <AnchorLink type="secondary" to={ROUTES.HELP}>
              {t("footer.help")}
            </AnchorLink>
          </div>
        </FooterCol>
        <FooterCol>
          <FooterIcons />
        </FooterCol>
        <FooterCol>
          <Column>
            <Row justifyContent="center" mb="0">
              <Text fontSize="0.8rem" color={theme.colorPrimary}>
                <p>© e-dream, inc</p>
              </Text>
            </Row>
            <Row justifyContent="center" mb="0">
              <Text fontSize="0.6rem" color={theme.colorPrimary}>
                <p>infinidream is a trademark of e-dream, inc.</p>
              </Text>
            </Row>
            <Row justifyContent="center" mb="0">
              <Text fontSize="0.6rem" color={theme.colorPrimary}>
                <BuildVersion />
              </Text>
            </Row>
          </Column>
        </FooterCol>
      </FooterRow>
    </StyledFooter>
  );
};
