import { Container, Controls } from "@videojs/react";
import styled from "styled-components";

export const VideoWrapper = styled(Container)`
  position: relative;
  width: 100%;
  max-width: 1024px;
  aspect-ratio: 16 / 9;
  overflow: hidden;

  &:focus:not(:focus-visible) {
    outline: none;
  }

  &:fullscreen {
    background: black;
  }
`;

export const VideoContainer = styled.div<{
  isActive: boolean;
  crossfadeMs: number;
}>`
  position: absolute;
  width: 100%;
  height: 100%;
  transition: opacity ${(props) => props.crossfadeMs}ms ease;
  opacity: ${(props) => (props.isActive ? 1 : 0)};
  z-index: ${(props) => (props.isActive ? 2 : 1)};

  video {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

export const ControlBar = styled(Controls.Content)`
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 3;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  height: 3rem;
  padding: 0 0.75rem;
  color: white;
  font-size: 0.875rem;
  font-variant-numeric: tabular-nums;
  background: rgba(43, 51, 63, 0.7);
  transition: opacity 0.3s ease;

  &:not([data-started]),
  &:not([data-visible]):not(:has(:focus-visible)) {
    opacity: 0;
    pointer-events: none;
  }

  .slider {
    position: relative;
    display: flex;
    align-items: center;
    height: 1.25rem;
    cursor: pointer;
    touch-action: none;
  }

  .time-slider {
    flex: 1;
    min-width: 0;
  }

  .volume-slider {
    flex: none;
    width: 5rem;
  }

  .slider-track {
    position: absolute;
    right: 0;
    left: 0;
    height: 4px;
    overflow: hidden;
    background: rgba(255, 255, 255, 0.3);
    border-radius: 9999px;
  }

  .slider-buffer,
  .slider-fill {
    position: absolute;
    top: 0;
    left: 0;
    height: 100%;
  }

  .slider-buffer {
    width: var(--media-slider-buffer);
    background: rgba(255, 255, 255, 0.4);
  }

  .slider-fill {
    width: var(--media-slider-fill);
    background: white;
  }

  .slider-thumb {
    position: absolute;
    left: var(--media-slider-fill);
    width: 12px;
    height: 12px;
    background: white;
    border-radius: 50%;
    transform: translateX(-50%);
  }

  .slider[data-dragging] .slider-thumb {
    left: var(--media-slider-pointer);
  }
`;

export const ControlButton = styled.button`
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  padding: 0;
  color: inherit;
  font-size: 1rem;
  background: none;
  border: 0;
  cursor: pointer;

  &[data-disabled] {
    opacity: 0.5;
    cursor: default;
  }
`;
