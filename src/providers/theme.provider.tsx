import { StyledProvider } from "@infinidream/shared/styles/styled-provider";
import { createGlobalStyle } from "styled-components";

const Style = createGlobalStyle`
  * { box-sizing: border-box; }

  html, body, #root {
    background: #000;
    color: #555;
    margin: 0;
    font-family: "Lato", sans-serif;
    font-size: 16px;
  }
`;

export const ThemeProvider: React.FC<{
  children?: React.ReactNode;
}> = ({ children }) => (
  <StyledProvider>
    <Style />
    {children}
  </StyledProvider>
);

export default ThemeProvider;
