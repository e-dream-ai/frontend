import styled, { css } from "styled-components";
import type { SpaceProps, TypographyProps } from "styled-system";
import { space, typography } from "styled-system";
import type { Sizes } from "../../types/sizes.types";
import type { TextTransform, Types } from "../../types/style-types.types";

const iconSize = (fontSize: string) => css`
  .button-before,
  .button-after {
    font-size: ${fontSize};
  }
`;

const brightenOnHover = css`
  &:hover {
    filter: brightness(140%);
  }
`;

const ButtonSizes = {
  sm: css`
    height: 2rem;
    ${iconSize("1.2rem")}
  `,
  md: css`
    font-size: 1.2rem;
    height: 2.625rem;
    ${iconSize("1.6rem")}
  `,
  lg: css`
    font-size: 1.6;
    height: 3rem;
    ${iconSize("2rem")}
  `,
};

const ButtonTypes = {
  default: css`
    background-color: ${(props) => props.theme.textPrimaryColor};
  `,
  primary: css`
    background-color: ${(props) => props.theme.colorPrimary};
    color: ${(props) => props.theme.black};
    ${brightenOnHover}
  `,
  secondary: css`
    background-color: ${(props) => props.theme.colorSecondary};
    color: black;
    ${brightenOnHover}
  `,
  tertiary: css`
    background-color: ${(props) => props.theme.inputBackgroundColor};
    color: ${(props) => props.theme.textAccentColor};
    ${brightenOnHover}
  `,
  success: css``,
  danger: css`
    background-color: ${(props) => props.theme.colorDanger};
    color: ${(props) => props.theme.black};
    ${brightenOnHover}
  `,
};

const ButtonTransparentTypes = {
  default: css`
    color: ${(props) => props.theme.textAccentColor};
    &:hover {
      color: ${(props) => props.theme.colorSecondary};
    }
  `,
  primary: css`
    color: ${(props) => props.theme.colorPrimary};
    &:hover {
      color: ${(props) => props.theme.colorSecondary};
    }
  `,
  secondary: css`
    color: ${(props) => props.theme.colorSecondary};
  `,
  tertiary: css``,
  success: css``,
  danger: css`
    color: ${(props) => props.theme.colorDanger};
    ${brightenOnHover}
  `,
};

export const StyledButton = styled.button<
  {
    size: Sizes;
    buttonType: Types;
    transparent?: boolean;
    textTransform?: TextTransform;
  } & SpaceProps &
    TypographyProps
>`
  display: inline-flex;
  height: fit-content;
  align-items: center;
  justify-content: center;
  text-transform: ${(props) => props.textTransform ?? "uppercase"};
  padding: 6px 12px;
  margin-bottom: 0;
  border: 1px solid transparent;
  border-radius: 4px;
  cursor: pointer;
  background-color: ${(props) => (props.transparent ? "transparent" : "none")};
  text-wrap: nowrap;

  -webkit-transition:
    filter linear 0.4s,
    background-color linear 0.4s,
    border-color linear 0.4s;
    opacity linear 0.4s;
  transition:
    filter linear 0.4s,
    background-color linear 0.4s,
    border-color linear 0.4s,
    opacity linear 0.4s;

  ${(props) =>
    props.transparent
      ? ButtonTransparentTypes[props.buttonType]
      : ButtonTypes[props.buttonType]}
  ${(props) => ButtonSizes[props.size]}

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  .react-tooltip {
    text-transform: none;
  }

  ${space}
  ${typography}
`;

export const ButtonBefore = styled.span`
  margin-right: 5px;
`;

export const ButtonAfter = styled.span`
  margin-left: 5px;
`;
