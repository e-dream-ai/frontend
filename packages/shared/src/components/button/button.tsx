import React from "react";
import type { SpaceProps, TypographyProps } from "styled-system";
import type { Sizes } from "../../types/sizes.types";
import type { TextTransform, Types } from "../../types/style-types.types";
import { ButtonAfter, ButtonBefore, StyledButton } from "./button.styled";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";

type ButtonProps = React.ComponentProps<"button"> & {
  children?: React.ReactNode;
  isLoading?: boolean;
  size?: Sizes;
  before?: React.ReactNode;
  after?: React.ReactNode;
  buttonType?: Types;
  transparent?: boolean;
  textTransform?: TextTransform;
} & SpaceProps &
  TypographyProps;

export const Button = ({
  children,
  before,
  after,
  isLoading,
  disabled,
  size = "md",
  buttonType = "primary",
  transparent,
  ...props
}: ButtonProps) => (
  <StyledButton
    size={size}
    disabled={isLoading || disabled}
    buttonType={buttonType}
    transparent={transparent}
    {...props}
  >
    {before && <ButtonBefore className="button-before">{before}</ButtonBefore>}
    {children}
    {after && !isLoading && (
      <ButtonAfter className="button-after">{after}</ButtonAfter>
    )}
    {isLoading && (
      <ButtonAfter>
        <FontAwesomeIcon icon={faSpinner} spin />
      </ButtonAfter>
    )}
    <div className="overlay" />
  </StyledButton>
);
