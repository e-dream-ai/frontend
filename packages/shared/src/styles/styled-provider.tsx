import isPropValid from "@emotion/is-prop-valid";
import {
  StyleSheetManager,
  ThemeProvider,
  createGlobalStyle,
} from "styled-components";
import type { ShouldForwardProp } from "styled-components";
import { PrimaryTheme } from "../constants/colors.constants";

const forwardValidHtmlProps: ShouldForwardProp<"web"> = (prop, target) =>
  typeof target !== "string" || isPropValid(prop);

const GlobalStyle = createGlobalStyle`
  * { box-sizing: border-box; }

  html, body, #root {
    background: #000;
    color: #555;
    margin: 0;
    font-family: "Lato", sans-serif;
    font-size: 16px;
  }
`;

export const StyledProvider: React.FC<{ children?: React.ReactNode }> = ({
  children,
}) => (
  <StyleSheetManager
    shouldForwardProp={forwardValidHtmlProps}
    enableVendorPrefixes
  >
    <ThemeProvider theme={PrimaryTheme}>
      <GlobalStyle />
      {children}
    </ThemeProvider>
  </StyleSheetManager>
);
