import styled, { css, keyframes } from "styled-components";
import { FLOW } from "@infinidream/shared/constants/flow-theme.constants";
import {
  ProgressContent,
  ProgressEta,
} from "@infinidream/shared/components/dream-progress/dream-progress.styled";

const errorBreathe = keyframes`
  0%, 100% { box-shadow: 0 0 0 0 ${FLOW.errorDim}; }
  50%      { box-shadow: 0 0 0 6px transparent; }
`;

export const CardWrapper = styled.div<{
  $loop?: boolean;
  $isDragging?: boolean;
  $uploading?: boolean;
  $failed?: boolean;
  $ratio?: number;
}>`
  flex-shrink: 0;

  height: 100px;
  aspect-ratio: ${(p) => p.$ratio ?? 1.4};
  border-radius: ${FLOW.radiusSm};
  overflow: hidden;
  isolation: isolate;
  border: 2px solid ${FLOW.border};
  position: relative;
  cursor: grab;
  transition:
    border-color 0.2s,
    opacity 0.2s,
    transform 0.2s,
    box-shadow 0.2s;

  ${(props) =>
    props.$loop &&
    css`
      opacity: 0.5;
      cursor: default;
      border-style: dashed;
    `}

  ${(props) =>
    props.$isDragging &&
    css`
      opacity: 0.4;
      transform: scale(0.95);
    `}

  ${(props) =>
    props.$uploading &&
    css`
      cursor: default;
      border-color: ${FLOW.accent};
    `}

  ${(props) =>
    props.$failed &&
    css`
      cursor: default;
      border-color: ${FLOW.error};
      animation: ${errorBreathe} 1.8s ease-in-out infinite;
    `}

  &:hover {
    border-color: ${(props) =>
      props.$failed
        ? FLOW.error
        : props.$uploading
          ? FLOW.accent
          : props.$loop
            ? FLOW.border
            : FLOW.borderHover};
  }
`;

export const CardImage = styled.img<{ $uploading?: boolean }>`
  width: 100%;
  height: 100%;
  /* The wrapper is sized to this image's ratio, so contain and cover agree.
     contain is the safer of the two: if the box is ever slightly off, the
     frame letterboxes instead of silently cropping. */
  object-fit: contain;
  display: block;
  transition: filter 0.4s ease;
  ${(p) =>
    p.$uploading &&
    css`
      filter: brightness(0.4) saturate(0.55);
    `}
`;

export const UploadOverlay = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  background: rgba(12, 12, 14, 0.35);
  pointer-events: none;
`;

export const UploadRing = styled.svg`
  width: 38px;
  height: 38px;
  transform: rotate(-90deg);
`;

export const UploadRingTrack = styled.circle`
  fill: none;
  stroke: rgba(212, 168, 83, 0.18);
  stroke-width: 3;
`;

export const UploadRingFill = styled.circle<{ $percent: number }>`
  fill: none;
  stroke: ${FLOW.accent};
  stroke-width: 3;
  stroke-linecap: round;
  /* circumference = 2π × 16 ≈ 100.53 → use 100 for cleaner math */
  stroke-dasharray: 100;
  stroke-dashoffset: ${(p) => 100 - Math.max(0, Math.min(100, p.$percent))};
  transition: stroke-dashoffset 0.4s cubic-bezier(0.4, 0, 0.2, 1);
`;

export const UploadPercent = styled.span`
  font-family: ${FLOW.fontFamily};
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: ${FLOW.accent};
  font-variant-numeric: tabular-nums;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6);
`;

export const FailedOverlay = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  background: rgba(12, 12, 14, 0.5);
  backdrop-filter: blur(2px);
  -webkit-backdrop-filter: blur(2px);
  color: ${FLOW.error};
  font-family: ${FLOW.fontFamily};
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  pointer-events: none;

  svg {
    color: ${FLOW.error};
  }
`;

export const CardPlaceholder = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  background: linear-gradient(135deg, #1a1520, #1d1825);
  font-size: 11px;
  color: ${FLOW.textMuted};
`;

const framePulse = keyframes`
  0%, 100% { opacity: 0.45; }
  50% { opacity: 0.75; }
`;

export const LoadingPlaceholder = styled(CardPlaceholder)`
  animation: ${framePulse} 1.4s ease-in-out infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
    opacity: 0.55;
  }
`;

export const GenerationPlaceholder = styled(CardPlaceholder)`
  box-sizing: border-box;
  padding: 10px 10px 28px;

  ${ProgressContent} {
    gap: 5px;
    font-size: 11px;
  }

  ${ProgressEta} {
    font-size: 10px;
  }
`;

export const CardLabel = styled.div`
  position: absolute;
  bottom: 6px;
  left: 8px;
  font-size: 10px;
  font-weight: 600;
  color: #fff;
  background: rgba(0, 0, 0, 0.6);
  padding: 2px 6px;
  border-radius: 4px;
  backdrop-filter: blur(4px);
`;

export const LoopBadge = styled.span`
  font-size: 9px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: ${FLOW.accent};
  opacity: 0.7;
`;

export const DeleteButton = styled.button`
  position: absolute;
  top: 4px;
  right: 4px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.7);
  color: ${FLOW.textMuted};
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.2s;

  ${CardWrapper}:hover & {
    opacity: 1;
  }
`;
