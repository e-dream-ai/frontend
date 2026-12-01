import styled from "styled-components";
import { FLOW } from "@infinidream/shared/constants/flow-theme.constants";

export const ActionList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0;
  border: 1px solid ${(props) => props.theme.colorBackgroundQuaternary};
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 1rem;
`;

export const ActionRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.625rem 0.75rem;
  border-bottom: 1px solid ${(props) => props.theme.colorBackgroundQuaternary};

  &:last-child {
    border-bottom: none;
  }
`;

export const ActionLoraSelect = styled.select`
  flex-shrink: 0;
  max-width: 11rem;
  padding: 0.5rem 0.5rem;
  border: 1px solid ${(props) => props.theme.colorBackgroundQuaternary};
  border-radius: 4px;
  background: ${(props) => props.theme.colorBackgroundSecondary};
  color: ${(props) => props.theme.textPrimaryColor};
  font-size: 0.8125rem;
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: ${(props) => props.theme.colorPrimary};
  }

  &:disabled {
    cursor: default;
    opacity: 0.6;
  }
`;

export const ActionInput = styled.input`
  flex: 1;
  min-width: 0;
  padding: 0.5rem;
  border: 1px solid ${(props) => props.theme.colorBackgroundQuaternary};
  border-radius: 4px;
  background: ${(props) => props.theme.colorBackgroundSecondary};
  color: ${(props) => props.theme.textPrimaryColor};
  font-size: 0.875rem;

  &:focus {
    outline: none;
    border-color: ${(props) => props.theme.colorPrimary};
  }

  /* Still selectable and copyable, just visibly not for typing into. */
  &:read-only {
    background: transparent;
    color: ${(props) => props.theme.textBodyColor};
  }

  &:read-only:focus {
    border-color: ${(props) => props.theme.colorBackgroundQuaternary};
  }
`;

export const ActionIndex = styled.span`
  flex-shrink: 0;
  width: 1.25rem;
  text-align: right;
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
  color: ${(props) => props.theme.textBodyColor};
  opacity: 0.6;
`;

export const DeleteButton = styled.button`
  background: none;
  border: none;
  color: ${(props) => props.theme.textBodyColor};
  cursor: pointer;
  padding: 0.25rem;
  font-size: 1rem;
  opacity: 0.6;

  &:hover {
    opacity: 1;
    color: ${(props) => props.theme.colorDanger || "#e55"};
  }
`;

export const EditCopyButton = styled.button`
  display: flex;
  align-items: center;
  background: none;
  border: none;
  color: ${(props) => props.theme.textBodyColor};
  cursor: pointer;
  padding: 0.25rem;
  opacity: 0.6;

  &:hover {
    opacity: 1;
    color: ${(props) => props.theme.colorPrimary};
  }
`;

// Holds the pencil's place on a row without one, so the prompts line up.
export const EditCopySpacer = styled.span`
  flex-shrink: 0;
  width: calc(14px + 0.5rem);
`;

export const SummaryBox = styled.div`
  border: 1px solid ${FLOW.border};
  border-radius: ${FLOW.radiusSm};
  background: ${FLOW.bgElevated};
  padding: 1rem;
  text-align: center;
  font-size: 0.875rem;
  color: ${FLOW.textDim};
  /* Aligns with GenerateSection's 28px inset — it is a sibling, not a child. */
  margin: 0 ${FLOW.inset} 24px;

  @media (max-width: 480px) {
    margin: 0 ${FLOW.insetNarrow} ${FLOW.insetNarrow};
  }
`;

export const SummaryHighlight = styled.span`
  color: ${(props) => props.theme.textPrimaryColor};
  font-weight: 600;
`;
