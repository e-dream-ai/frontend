import styled from "styled-components";
import type {
  SpaceProps,
  WidthProps,
  FlexboxProps,
  DisplayProps,
  GridProps,
} from "styled-system";
import { space, width, flexbox, display, grid } from "styled-system";

type ColumnProps = SpaceProps & WidthProps & FlexboxProps;

type RowProps = {
  separator?: boolean;
} & ColumnProps &
  DisplayProps &
  GridProps;

export const Row = styled.div<RowProps>`
  display: flex;
  border-bottom: ${(props) =>
    props.separator ? `1px solid ${props.theme.textPrimaryColor}` : "0"};
  margin-bottom: 1rem;
  ${space}
  ${width}
  ${flexbox}
  ${grid}
  ${display}
`;

export const Column = styled.div<ColumnProps>`
  display: flex;
  flex-flow: column;
  ${space}
  ${width}
  ${flexbox}
`;
