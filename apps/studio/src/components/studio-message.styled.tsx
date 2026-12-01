import styled, { css } from "styled-components";
import { Link } from "react-router-dom";
import { MainAppLink } from "@infinidream/shared/components/main-app-link/main-app-link";
import { FLOW } from "@infinidream/shared/constants/flow-theme.constants";
import { Panel } from "./project-dialog.styled";

export const Screen = styled.main`
  min-height: 100vh;
  padding: 0 16px;
  background: ${FLOW.bg};
`;

export const Wrapper = styled(Panel)`
  margin: 12vh auto 0;
  text-align: center;
  box-shadow: none;
`;

const actionLink = css`
  display: inline-block;
  padding: 8px 14px;
  border-radius: ${FLOW.radiusSm};
  border: 1px solid ${FLOW.accent};
  background: ${FLOW.accentDim};
  color: ${FLOW.accent};
  font-size: 13px;
  font-weight: 500;
  text-decoration: none;
  transition:
    background 0.15s,
    color 0.15s;

  &:hover {
    background: ${FLOW.accent};
    color: ${FLOW.bg};
  }

  &:focus-visible {
    outline: 2px solid ${FLOW.accent};
    outline-offset: 2px;
  }
`;

export const BackLink = styled(Link)`
  ${actionLink}
`;

export const MainAppActionLink = styled(MainAppLink)`
  ${actionLink}
`;
