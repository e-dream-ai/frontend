import isPropValid from "@emotion/is-prop-valid";
import { StyleSheetManager, ThemeProvider } from "styled-components";
import type { ShouldForwardProp } from "styled-components";
import { PrimaryTheme } from "../constants/colors.constants";

const forwardValidHtmlProps: ShouldForwardProp<"web"> = (prop, target) =>
  typeof target !== "string" || isPropValid(prop);

export const StyledProvider: React.FC<{ children?: React.ReactNode }> = ({
  children,
}) => (
  <StyleSheetManager
    shouldForwardProp={forwardValidHtmlProps}
    enableVendorPrefixes
  >
    <ThemeProvider theme={PrimaryTheme}>{children}</ThemeProvider>
  </StyleSheetManager>
);
