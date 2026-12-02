import styled from "styled-components";
import type { SpaceProps, WidthProps, FlexboxProps } from "styled-system";
import { space, width, flexbox } from "styled-system";

type CardProps = SpaceProps & WidthProps & FlexboxProps;

export const Card = styled.div<CardProps>`
  background-color: ${(props) => props.theme.colorBackgroundQuaternary};

  &:hover {
    background-color: ${(props) => props.theme.colorBackgroundSecondary};
  }

  ${space}
  ${width}
  ${flexbox}
`;
