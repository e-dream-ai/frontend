import styled from "styled-components";
import { MainAppLink } from "@infinidream/shared/components/main-app-link/main-app-link";
import {
  FLOW,
  flowSlideIn,
} from "@infinidream/shared/constants/flow-theme.constants";
import { HISTORY_ROW_HEIGHT } from "./transition-history.styled";

export const PanelContainer = styled.div`
  padding: 24px 28px;
  border-top: 1px solid ${FLOW.border};
  animation: ${flowSlideIn} 0.4s ease;
`;

export const PanelHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  /* Reserved once, so the row is the same height whether or not the history
     strip on its right has anything in it. Without this the panel grew and
     shrank as takes completed, shoving the preview below it up and down. */
  min-height: ${HISTORY_ROW_HEIGHT}px;
  margin-bottom: 12px;
`;

export const PanelHeaderMain = styled.div`
  min-width: 0;
`;

export const PanelTitle = styled.span`
  font-family: ${FLOW.fontFamily};
  font-size: 11px;
  font-weight: 600;
  color: ${FLOW.textMuted};
  text-transform: uppercase;
  letter-spacing: 0.12em;
`;

export const PanelSubtitle = styled.span`
  font-family: ${FLOW.fontFamily};
  font-size: 12px;
  color: ${FLOW.textDim};
`;

/**
 * Take timestamp beside the edited transition's name. Matches the accent the
 * history rail gives the current take, so the header and the rail read as the
 * same fact stated twice.
 */
export const SubtitleTime = styled.span`
  color: ${FLOW.accent};
  font-weight: 600;
  white-space: nowrap;
`;

export const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
`;

export const FieldRow = styled.div`
  display: flex;
  align-items: flex-end;
  gap: 12px;
  flex-wrap: wrap;
`;

export const FieldGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

export const FieldLabel = styled.label`
  font-family: ${FLOW.fontFamily};
  font-size: 11px;
  color: ${FLOW.textDim};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

export const Select = styled.select`
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
  background-color: ${FLOW.bgInput};
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6' fill='none'><path d='M1 1l4 4 4-4' stroke='%238a8890' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/></svg>");
  background-repeat: no-repeat;
  background-position: right 12px center;
  border: 1px solid ${FLOW.border};
  border-radius: ${FLOW.radiusSm};
  color: ${FLOW.text};
  font-family: ${FLOW.fontFamily};
  font-size: 13px;
  padding: 6px 32px 6px 12px;
  cursor: pointer;
  min-width: 140px;

  &:hover {
    border-color: ${FLOW.borderHover};
  }

  &:focus {
    outline: none;
    border-color: ${FLOW.accent};
  }
`;

export const PromptTextarea = styled.textarea<{ $invalid?: boolean }>`
  background: ${FLOW.bgInput};
  border: 1px solid ${(p) => (p.$invalid ? FLOW.error : FLOW.border)};
  border-radius: ${FLOW.radiusSm};
  color: ${FLOW.text};
  font-family: ${FLOW.fontFamily};
  font-size: 13px;
  padding: 10px 12px;
  width: 100%;
  min-height: 120px;
  resize: none;
  transition: border-color 0.18s ease;

  &:hover {
    border-color: ${(p) => (p.$invalid ? FLOW.error : FLOW.borderHover)};
  }

  &:focus {
    outline: none;
    border-color: ${(p) => (p.$invalid ? FLOW.error : FLOW.accent)};
  }

  &::placeholder {
    color: ${FLOW.textMuted};
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;

    &:hover {
      border-color: ${FLOW.border};
    }
  }
`;

export const FieldHint = styled.p`
  margin: 6px 0 0;
  font-family: ${FLOW.fontFamily};
  font-size: 11px;
  line-height: 1.45;
  color: ${FLOW.textMuted};
`;

export const RequiredMark = styled.span`
  color: ${FLOW.error};
  margin-left: 4px;
`;

export const ScopeHint = styled.div`
  margin-top: 10px;
  font-family: ${FLOW.fontFamily};
  font-size: 11px;
  color: ${FLOW.textMuted};
  letter-spacing: 0.04em;
`;

export const ValidationHint = styled.div`
  margin-top: 10px;
  font-family: ${FLOW.fontFamily};
  font-size: 11px;
  color: ${FLOW.error};
  letter-spacing: 0.04em;
`;

export const GenerateButton = styled.button<{ $disabled?: boolean }>`
  background: ${(p) => (p.$disabled ? FLOW.bgInput : FLOW.accentDim)};
  color: ${(p) => (p.$disabled ? FLOW.textMuted : FLOW.accent)};
  border: 1px solid ${(p) => (p.$disabled ? FLOW.border : FLOW.accent)};
  border-radius: ${FLOW.radiusSm};
  font-family: ${FLOW.fontFamily};
  font-size: 12px;
  font-weight: 500;
  padding: 6px 14px;
  cursor: ${(p) => (p.$disabled ? "not-allowed" : "pointer")};
  transition: all 0.2s ease;
  white-space: nowrap;

  &:hover:not(:disabled) {
    background: ${FLOW.accent};
    color: ${FLOW.bg};
  }
`;

export const OpenDreamLink = styled(MainAppLink)`
  color: ${FLOW.textDim};
  font-family: ${FLOW.fontFamily};
  font-size: 12px;
  padding: 6px 0;
  white-space: nowrap;
  text-decoration: underline;
  text-underline-offset: 3px;

  &:hover {
    color: ${FLOW.text};
  }

  &:focus-visible {
    outline: 2px solid ${FLOW.selected};
    outline-offset: 3px;
    border-radius: ${FLOW.radiusSm};
  }
`;

/** Fold-out for settings most runs leave at their defaults. */
export const AdvancedDetails = styled.details`
  &[open] > summary {
    margin-bottom: 12px;
  }

  &[open] > summary::before {
    transform: rotate(90deg);
  }
`;

/** The fold-out's heading, styled as a section title with a disclosure arrow. */
export const AdvancedSummary = styled.summary`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: ${FLOW.fontFamily};
  font-size: 13px;
  font-weight: 600;
  color: ${FLOW.text};
  text-transform: uppercase;
  letter-spacing: 0.1em;
  cursor: pointer;
  list-style: none;
  user-select: none;

  &::-webkit-details-marker {
    display: none;
  }

  &::before {
    content: "▸";
    color: ${FLOW.textMuted};
    transition: transform 0.15s ease;
  }

  &:hover {
    color: ${FLOW.accent};
  }
`;

/** The flow panel's fold-out, set off from the hints and notices above it. */
export const PanelAdvancedDetails = styled(AdvancedDetails)`
  margin-top: 16px;
`;

export const ResetLink = styled.button`
  margin-left: 12px;
  background: none;
  border: none;
  color: ${FLOW.textMuted};
  font-family: ${FLOW.fontFamily};
  font-size: 12px;
  cursor: pointer;
  padding: 0;
  text-decoration: underline;

  &:hover {
    color: ${FLOW.textDim};
  }
`;

export const ExpandedSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 12px;
  border-top: 1px solid ${FLOW.border};
`;

export const ParamFields = styled.div`
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
  align-items: flex-start;
  padding: 4px 0 0;
`;

export const ParamGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

export const ParamTitle = styled.span`
  font-family: ${FLOW.fontFamily};
  font-size: 11px;
  line-height: 1.3;
  color: ${FLOW.textDim};
  margin-bottom: 8px;
`;

export const ParamName = styled.label`
  font-family: ${FLOW.fontFamilyMono};
  font-size: 10px;
  line-height: 18px;
  letter-spacing: 0.02em;
  color: ${FLOW.textMuted};
`;

export const NumberInput = styled.input`
  background: ${FLOW.bgInput};
  border: 1px solid ${FLOW.border};
  border-radius: ${FLOW.radiusSm};
  color: ${FLOW.text};
  font-family: ${FLOW.fontFamily};
  font-size: 13px;
  padding: 6px 10px;
  width: 80px;

  &:hover {
    border-color: ${FLOW.borderHover};
  }

  &:focus {
    outline: none;
    border-color: ${FLOW.accent};
  }
`;
