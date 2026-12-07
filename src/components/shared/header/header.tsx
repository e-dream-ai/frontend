import { useTranslation } from "react-i18next";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  HeaderContainer,
  LogoAnchor,
  LogoContainer,
  LogoProfileWrapper,
  NavContainer,
  Nav,
  ProfileContainer,
} from "./header.styled";
import { HeaderProfile } from "./header-profile";
import { KebabMenu } from "./kebab-menu";
import { ROUTES } from "@infinidream/shared/constants/routes.constants";
import { NavList } from "./menu-header";
import useAuth from "@infinidream/shared/hooks/useAuth";
import { useWindowSize } from "@/hooks/useWindowSize";
import { Row } from "@infinidream/shared/components/row/row";
import { DEVICES_ON_PX } from "@/constants/devices.constants";
import StyledHeaderBase, {
  LogoIcon as LogoIconBase,
  HeaderTitle as HeaderTitleBase,
} from "./header.styled";

const MotionStyledHeader = motion.create(StyledHeaderBase);
const MotionLogoIcon = motion.create(LogoIconBase);
const MotionHeaderTitle = motion.create(HeaderTitleBase);
const EXPANDED_LOGO_HEIGHT = "4rem";
const SCROLLED_LOGO_HEIGHT = "2.5rem";
const EXPANDED_TITLE_FONT_SIZE = "2.2rem";
const SCROLLED_TITLE_FONT_SIZE = "1.6rem";

export const Header: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { width } = useWindowSize();
  const { scrollY } = useScroll();
  const isMobileSOrBelow =
    (width ?? Number.POSITIVE_INFINITY) <= DEVICES_ON_PX.MOBILE_S;

  const logoHeight = useTransform(
    scrollY,
    [0, 150],
    isMobileSOrBelow
      ? [SCROLLED_LOGO_HEIGHT, SCROLLED_LOGO_HEIGHT]
      : [EXPANDED_LOGO_HEIGHT, SCROLLED_LOGO_HEIGHT],
  );
  const titleFontSize = useTransform(
    scrollY,
    [0, 150],
    isMobileSOrBelow
      ? [SCROLLED_TITLE_FONT_SIZE, SCROLLED_TITLE_FONT_SIZE]
      : [EXPANDED_TITLE_FONT_SIZE, SCROLLED_TITLE_FONT_SIZE],
  );

  const headerPaddingTop = useTransform(scrollY, [0, 150], ["1rem", "0.5rem"]);
  const headerPaddingBottom = useTransform(
    scrollY,
    [0, 150],
    ["1rem", "0.5rem"],
  );

  return (
    <HeaderContainer>
      <MotionStyledHeader
        flexDirection="row"
        flexWrap={["wrap", "wrap", "nowrap", "nowrap"]}
        justifyContent="space-between"
        style={{
          paddingTop: headerPaddingTop as unknown as string,
          paddingBottom: headerPaddingBottom as unknown as string,
          transition: "padding 0.2s ease",
        }}
      >
        <LogoProfileWrapper
          order={[1, 1, 4, 4]}
          flexDirection="row"
          alignItems="center"
          display={["flex", "flex", "none", "none"]}
        >
          <LogoContainer>
            <LogoAnchor to={user ? ROUTES.REMOTE_CONTROL : ROUTES.ROOT}>
              <MotionLogoIcon
                src="/images/edream-logo-512x512.png"
                alt={t("header.e_dream")}
                style={{ height: logoHeight }}
              />
              <MotionHeaderTitle
                style={{
                  fontSize: titleFontSize,
                }}
              >
                {t("header.e_dream")}
              </MotionHeaderTitle>
            </LogoAnchor>
          </LogoContainer>

          <ProfileContainer ml="0rem">
            <HeaderProfile />
            <Row
              m={0}
              ml="0.6rem"
              display={user ? "flex" : ["flex", "flex", "none", "none"]}
            >
              <KebabMenu />
            </Row>
          </ProfileContainer>
        </LogoProfileWrapper>

        <LogoContainer order={1} display={["none", "none", "flex", "flex"]}>
          <LogoAnchor to={user ? ROUTES.REMOTE_CONTROL : ROUTES.ROOT}>
            <MotionLogoIcon
              src="/images/edream-logo-512x512.png"
              alt={t("header.e_dream")}
              style={{ height: logoHeight }}
            />
            <MotionHeaderTitle
              style={{
                fontSize: titleFontSize,
              }}
            >
              {t("header.e_dream")}
            </MotionHeaderTitle>
          </LogoAnchor>
        </LogoContainer>

        <NavContainer
          order={[2, 2, 2, 2]}
          justifyContent="space-between"
          display={["flex", "flex", "flex", "flex"]}
        >
          <Nav>
            <NavList />
          </Nav>
        </NavContainer>

        <ProfileContainer
          order={[3, 3, 3, 3]}
          ml={user ? "0rem" : "1rem"}
          display={["none", "none", "flex", "flex"]}
        >
          <HeaderProfile />
          <Row
            m={0}
            ml="0.4rem"
            display={
              user
                ? ["none", "none", "flex", "flex"]
                : ["flex", "flex", "flex", "none"]
            }
          >
            <KebabMenu />
          </Row>
        </ProfileContainer>
      </MotionStyledHeader>
    </HeaderContainer>
  );
};

export default Header;
