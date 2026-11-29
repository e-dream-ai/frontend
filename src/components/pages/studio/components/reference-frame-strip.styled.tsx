import styled from "styled-components";
import { FLOW } from "@infinidream/shared/constants/flow-theme.constants";

export const StripSection = styled.div`
  padding: 24px 28px;
`;

export const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
`;

export const SectionActions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const SelectionCount = styled.span`
  font-family: ${FLOW.fontFamily};
  font-size: 12px;
  font-weight: 600;
  color: ${FLOW.selected};
  white-space: nowrap;
`;

/**
 * How many rendered transitions have been edited since. Kept beside the
 * selection count so work waiting outside the current scope stays visible —
 * with a selection active, Generate runs the selection, not these.
 */
export const StaleCount = styled.span`
  font-family: ${FLOW.fontFamily};
  font-size: 12px;
  font-weight: 600;
  color: ${FLOW.accent};
  white-space: nowrap;
`;

export const SelectionButton = styled.button`
  background: none;
  border: 1px solid ${FLOW.border};
  border-radius: ${FLOW.radiusSm};
  color: ${FLOW.textDim};
  cursor: pointer;
  font-family: ${FLOW.fontFamily};
  font-size: 11px;
  letter-spacing: 0.04em;
  padding: 4px 10px;
  white-space: nowrap;
  transition:
    color 0.18s ease,
    border-color 0.18s ease;

  &:hover:not(:disabled) {
    color: ${FLOW.text};
    border-color: ${FLOW.selected};
  }

  &:disabled {
    opacity: 0.4;
    cursor: default;
  }
`;

export const SectionLabel = styled.div`
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: ${FLOW.textMuted};
  font-family: ${FLOW.fontFamily};
`;

export const StripContainer = styled.div`
  display: flex;
  align-items: center;
  /* "safe" centers when the strip fits, but falls back to start-alignment when
     it overflows — otherwise the start-side overflow is unreachable by scrolling
     (and by drag auto-scroll) once there are enough reference frames. */
  justify-content: safe center;
  gap: 0;
  overflow-x: auto;
  padding-bottom: 8px;
`;

export const TransitionGap = styled.div`
  flex-shrink: 0;
  width: 64px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
`;

export const GapLine = styled.div`
  width: 32px;
  /* Matches the real connector in transition-gap.styled so the placeholder
     shown before transitions are derived doesn't read as a different thing. */
  border-top: 3px solid ${FLOW.connector};
  border-radius: 2px;
`;

export const StripControls = styled.div`
  display: flex;
  align-items: center;
  justify-content: safe center;
  gap: 12px;
  margin-top: 20px;
  overflow-x: auto;
  padding-bottom: 4px;

  @media (max-width: 480px) {
    justify-content: flex-start;
    gap: 8px;
  }
`;

export const AddButtons = styled.div`
  display: flex;
  gap: 8px;
  flex-shrink: 0;
`;

export const AddButton = styled.button`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  background: ${FLOW.bgElevated};
  border: 1px solid ${FLOW.border};
  border-radius: ${FLOW.radiusSm};
  color: ${FLOW.textDim};
  font-size: 13px;
  cursor: pointer;
  font-family: ${FLOW.fontFamily};
  transition: all 0.2s;
  white-space: nowrap;
  flex-shrink: 0;

  &:hover {
    border-color: ${FLOW.borderHover};
    color: ${FLOW.text};
  }

  @media (max-width: 480px) {
    padding: 7px 10px;
    font-size: 12px;
  }
`;

export const AddButtonPlus = styled.span`
  font-size: 15px;
  color: ${FLOW.accent};
`;

export const LoopToggle = styled.label`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: ${FLOW.textDim};
  cursor: pointer;
  user-select: none;
  font-family: ${FLOW.fontFamily};
  flex-shrink: 0;
  white-space: nowrap;
`;

export const LoopCheckbox = styled.input`
  accent-color: ${FLOW.accent};
  cursor: pointer;
`;

export const EmptyState = styled.div`
  text-align: center;
  padding: 48px 16px;
  color: ${FLOW.textDim};
  font-size: 14px;
`;
