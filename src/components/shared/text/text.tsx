import styled from "styled-components";
import type { ColorProps, SpaceProps, TypographyProps } from "styled-system";
import { color, space, typography } from "styled-system";

export const Text = styled.span<TypographyProps & SpaceProps & ColorProps>`
  ${space}
  color: ${(props) => props.theme.textAccentColor};
  ${color}
  ${typography}
`;

export default Text;
