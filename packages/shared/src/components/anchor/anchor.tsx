import styled, { css } from "styled-components";
import type { DisplayProps, SpaceProps } from "styled-system";
import { display, space } from "styled-system";
import type { Types } from "../../types/style-types.types";
import { Link } from "react-router-dom";

const accent = css`
  color: ${(props) => props.theme.textAccentColor};
  text-decoration: underline;
`;

const AnchorType = {
  default: accent,
  primary: accent,
  secondary: css`
    color: ${(props) => props.theme.colorPrimary};
    text-decoration: none;
  `,
  tertiary: css`
    color: ${(props) => props.theme.textPrimaryColor};
  `,
  success: css``,
  danger: css``,
};

type AnchorProps = {
  type?: Types;
} & SpaceProps &
  DisplayProps;

const anchorStyles = css<AnchorProps>`
  ${(props) => AnchorType[props.type || "primary"]}
  ${display}
  ${space}
  cursor: pointer;
  -webkit-transition:
    color linear 0.2s,
    background-color linear 0.2s,
    border-color linear 0.2s;
  transition:
    color linear 0.2s,
    background-color linear 0.2s,
    border-color linear 0.2s;

  &:hover {
    color: ${(props) => props.theme.colorSecondary};
  }
`;

export const Anchor = styled.a<AnchorProps>`
  ${anchorStyles}
`;

export const AnchorLink = styled(Link)<AnchorProps>`
  ${anchorStyles}
`;
