import type React from "react";
import { useState } from "react";
import styled, { keyframes } from "styled-components";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useIsPresent,
} from "framer-motion";
import { Row, Text } from "@/components/shared";
import { useTranslation } from "react-i18next";
import { Tooltip } from "react-tooltip";
import {
  FaThumbsUp,
  FaThumbsDown,
  FaStepBackward,
  FaStepForward,
  FaRegClosedCaptioning,
  FaClosedCaptioning,
} from "react-icons/fa";
import { LuTurtle, LuRabbit, LuSnail } from "react-icons/lu";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";
import RepeatIcon from "@/icons/repeat-icon";
import ShuffleIcon from "@/icons/shuffle-icon";
import FlyingBird from "@/icons/flying-bird";
import { DEVICES } from "@/constants/devices.constants";
import { usePlaybackSession } from "@/hooks/usePlaybackSession";
import { useRemoteControlCommands } from "@/hooks/useRemoteControlCommands";
import { useRemoteControlKeys } from "@/hooks/useRemoteControlKeys";
import { ReportDreamModal } from "@/components/modals/report-dream.modal";
import { REMOTE_CONTROLS } from "@infinidream/shared/constants/remote-control.constants";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@infinidream/shared/constants/routes.constants";
import { TOOLTIP_DELAY_MS } from "@/constants/toast.constants";
import { useWindowSize } from "@/hooks/useWindowSize";
import { DEVICES_ON_PX } from "@/constants/devices.constants";

const TRAY_COLORS = {
  HIGHLIGHT: "#d8cabb",
  LIGHT_TAUPE: "#b5a595",
  TAUPE: "#9c8c7c",
  SHADED_TAUPE: "#65584b",
  DARK_TAUPE: "#211c18",
};

const TRAY_EDGE_PX = 12;

// The edge is lit from above: a bright lip, shading down to its underside,
// which casts a short shadow on the face of the tray.
const EDGE_BEVEL = `linear-gradient(
  ${TRAY_COLORS.HIGHLIGHT} 0 1px,
  ${TRAY_COLORS.LIGHT_TAUPE} 1px,
  ${TRAY_COLORS.TAUPE} 45%,
  ${TRAY_COLORS.SHADED_TAUPE}
)`;
const EDGE_CAST_SHADOW = "linear-gradient(rgba(0, 0, 0, 0.7), transparent)";

// Far enough to take the tab above the tray and the shadow off screen too.
const OFF_SCREEN = { y: "150%" };

const slideFromBottom = {
  initial: OFF_SCREEN,
  animate: { y: 0, transition: { duration: 0.35, ease: "easeOut" } },
  exit: { ...OFF_SCREEN, transition: { duration: 0.25, ease: "easeIn" } },
} as const;

const formatTimecode = (s: number): string => {
  if (!Number.isFinite(s) || s < 0) return "--:--.--";
  const m = Math.floor(s / 60);
  const sec = s % 60;
  const p = (n: number) => n.toString().padStart(2, "0");
  const secInt = Math.floor(sec);
  const centiseconds = Math.floor((sec % 1) * 100);
  return `${p(m)}:${p(secInt)}.${p(centiseconds)}`;
};

/**
 * Render inside an AnimatePresence, so that the tray can slide away when it is
 * removed. The parent decides when there is a player to control.
 */
export const PlayerTray: React.FC = () => {
  const { t } = useTranslation();
  const {
    currentDream,
    isLoadingCurrentDream,
    isDesktopActive,
    isCreditOverlayVisible,
    isRepeatMode: repeatActive,
    isShuffleMode: shuffleActive,
    metrics: { currentTime, fps },
    send,
  } = usePlaybackSession();
  const navigate = useNavigate();
  const { width } = useWindowSize();
  const isDesktop = (width ?? 0) >= DEVICES_ON_PX.TABLET;
  const [isHidden, setIsHidden] = useState<boolean>(false);
  const {
    sendCommand: sendMessage,
    isReportOpen,
    closeReport,
  } = useRemoteControlCommands(currentDream, send);

  // While the tray slides away the remote control page may already be open, and
  // both would send the key.
  const isPresent = useIsPresent();
  useRemoteControlKeys(sendMessage, isPresent && !isHidden);

  const navigateToRemoteControl = (): void => {
    void navigate(ROUTES.REMOTE_CONTROL);
  };

  const title = currentDream?.name ?? t("components.current_dream.title");
  const artist = currentDream?.user?.name ?? t("common.unknown_author");
  const thumbnail = currentDream?.thumbnail;

  const isHighFps = fps > 32;
  const isLowFps = fps > 0 && fps < 1.5;
  const slowerIcon = isHighFps ? (
    <LuRabbit size={30} />
  ) : isLowFps ? (
    <LuSnail size={30} />
  ) : (
    <LuTurtle size={30} />
  );
  const fasterIcon = isHighFps ? (
    <FlyingBird width={30} height={30} />
  ) : isLowFps ? (
    <LuTurtle size={30} />
  ) : (
    <LuRabbit size={30} />
  );

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait" propagate>
        {isHidden ? (
          <TrayReopenButton
            key="reopen"
            {...slideFromBottom}
            aria-label={t("actions.open")}
            onClick={() => setIsHidden(false)}
          >
            <FaChevronUp size={16} />
            {t("remote_control.player_tray")}
          </TrayReopenButton>
        ) : (
          <TrayContainer
            key="tray"
            {...slideFromBottom}
            role="contentinfo"
            aria-label={t("remote_control.player_tray")}
          >
            <Content>
              <LeftSection>
                {isLoadingCurrentDream && !currentDream ? (
                  <>
                    <SkeletonArtwork aria-label={t("common.loading")} />
                    <TrackInfo>
                      <SkeletonTitle />
                      <SkeletonMeta />
                    </TrackInfo>
                  </>
                ) : (
                  <>
                    <Artwork
                      key={`${currentDream?.id ?? ""}-${
                        currentDream?.updated_at ?? ""
                      }`}
                      src={thumbnail}
                      alt={title}
                      onClick={navigateToRemoteControl}
                    />
                    <TrackInfo>
                      <TrackInfoRow>
                        <TrackInfoLeft>
                          <TrackTitle onClick={navigateToRemoteControl}>
                            {title}
                          </TrackTitle>
                          <TrackMeta onClick={navigateToRemoteControl}>
                            {artist}
                          </TrackMeta>
                        </TrackInfoLeft>
                        {isDesktopActive && (
                          <TrackInfoRight>
                            <TimecodeText>
                              {formatTimecode(currentTime)}
                            </TimecodeText>
                            <FpsText>
                              {fps > 0 ? `${fps.toFixed(2)} fps` : "--"}
                            </FpsText>
                          </TrackInfoRight>
                        )}
                      </TrackInfoRow>
                    </TrackInfo>
                  </>
                )}
              </LeftSection>

              <CenterRightRow>
                <CenterSection>
                  <PlayerControls
                    t={t}
                    onPrevious={() =>
                      sendMessage(REMOTE_CONTROLS.GO_PREVIOUS_DREAM.event)
                    }
                    onNext={() =>
                      sendMessage(REMOTE_CONTROLS.GO_NEXT_DREAM.event)
                    }
                    onLike={() =>
                      sendMessage(REMOTE_CONTROLS.LIKE_CURRENT_DREAM.event)
                    }
                    onDislike={() =>
                      sendMessage(REMOTE_CONTROLS.DISLIKE_CURRENT_DREAM.event)
                    }
                    enableTooltips={isDesktop}
                  />
                </CenterSection>

                <SideControls
                  isOn={isCreditOverlayVisible}
                  onToggle={() => {
                    sendMessage(REMOTE_CONTROLS.CREDIT.event);
                  }}
                  idSuffix="mobile"
                  enableTooltips={isDesktop}
                  isRepeatMode={repeatActive}
                  isShuffleMode={shuffleActive}
                  onRepeat={() =>
                    sendMessage(REMOTE_CONTROLS.TOGGLE_REPEAT.event)
                  }
                  onShuffle={() =>
                    sendMessage(REMOTE_CONTROLS.TOGGLE_SHUFFLE.event)
                  }
                />

                <RightSection>
                  <ColumnControls>
                    <SpeedControl
                      onSlower={() =>
                        sendMessage(REMOTE_CONTROLS.PLAYBACK_SLOWER.event)
                      }
                      onFaster={() =>
                        sendMessage(REMOTE_CONTROLS.PLAYBACK_FASTER.event)
                      }
                      enableTooltips={isDesktop}
                      slowerIcon={slowerIcon}
                      fasterIcon={fasterIcon}
                    />
                  </ColumnControls>
                </RightSection>
              </CenterRightRow>
              <CloseButton
                aria-label={t("actions.hide")}
                onClick={() => setIsHidden(true)}
                data-tooltip-id="player-tray-hide"
              >
                <FaChevronDown size={20} />
              </CloseButton>
              <Tooltip
                id="player-tray-hide"
                place="top"
                delayShow={TOOLTIP_DELAY_MS}
                content={t("actions.hide")}
              />
            </Content>
          </TrayContainer>
        )}
      </AnimatePresence>
      {currentDream && (
        <ReportDreamModal
          isOpen={isReportOpen}
          onCancel={closeReport}
          dream={currentDream}
        />
      )}
    </MotionConfig>
  );
};

interface PlayerControlsProps {
  t: (key: string) => string;
  onPrevious: () => void;
  onNext: () => void;
  onLike: () => void;
  onDislike: () => void;
  enableTooltips?: boolean;
}

const PlayerControls: React.FC<PlayerControlsProps> = ({
  t,
  onPrevious,
  onNext,
  onLike,
  onDislike,
  enableTooltips,
}) => (
  <ControlsGroup>
    <IconButton
      aria-label={t("actions.previous")}
      onClick={onPrevious}
      data-tooltip-id={enableTooltips ? "player-tray-previous" : undefined}
    >
      <FaStepBackward size={24} />
    </IconButton>
    {enableTooltips && (
      <Tooltip
        id="player-tray-previous"
        place="top"
        delayShow={TOOLTIP_DELAY_MS}
        content={t("actions.previous")}
      />
    )}

    <ColumnControls>
      <IconButton
        aria-label={t("actions.like")}
        onClick={onLike}
        data-tooltip-id={enableTooltips ? "player-tray-like" : undefined}
      >
        <FaThumbsUp size={24} />
      </IconButton>
      {enableTooltips && (
        <Tooltip
          id="player-tray-like"
          place="top"
          delayShow={TOOLTIP_DELAY_MS}
          content={t("actions.like")}
        />
      )}
      <IconButton
        aria-label={t("actions.dislike")}
        onClick={onDislike}
        data-tooltip-id={enableTooltips ? "player-tray-dislike" : undefined}
      >
        <FaThumbsDown size={24} />
      </IconButton>
      {enableTooltips && (
        <Tooltip
          id="player-tray-dislike"
          place="top"
          delayShow={TOOLTIP_DELAY_MS}
          content={t("actions.dislike")}
        />
      )}
    </ColumnControls>

    <IconButton
      aria-label={t("actions.next")}
      onClick={onNext}
      data-tooltip-id={enableTooltips ? "player-tray-next" : undefined}
    >
      <FaStepForward size={24} />
    </IconButton>
    {enableTooltips && (
      <Tooltip
        id="player-tray-next"
        place="top"
        delayShow={TOOLTIP_DELAY_MS}
        content={t("actions.next")}
      />
    )}
  </ControlsGroup>
);

interface SideControlsProps {
  isOn: boolean;
  onToggle: () => void;
  idSuffix?: string;
  enableTooltips?: boolean;
  isRepeatMode: boolean;
  isShuffleMode: boolean;
  onRepeat: () => void;
  onShuffle: () => void;
}

const SideControls: React.FC<SideControlsProps> = ({
  isOn,
  onToggle,
  idSuffix,
  enableTooltips,
  isRepeatMode,
  isShuffleMode,
  onRepeat,
  onShuffle,
}) => {
  const { t } = useTranslation();
  const tooltipId = `player-tray-credit-${idSuffix ?? "default"}`;
  return (
    <ColumnControls style={{ flexDirection: "row", gap: "0.3em" }}>
      <IconButton
        aria-label={isOn ? t("actions.captions_off") : t("actions.captions_on")}
        aria-pressed={isOn}
        onClick={onToggle}
        data-tooltip-id={enableTooltips ? tooltipId : undefined}
      >
        {isOn ? (
          <FaClosedCaptioning size={24} />
        ) : (
          <FaRegClosedCaptioning size={24} />
        )}
      </IconButton>
      {enableTooltips && (
        <Tooltip
          id={tooltipId}
          place="top"
          delayShow={TOOLTIP_DELAY_MS}
          content={t("components.remote_control.credit")}
        />
      )}

      <IconButton
        aria-label={t("components.remote_control.repeat")}
        aria-pressed={isRepeatMode}
        onClick={onRepeat}
        data-tooltip-id={
          enableTooltips
            ? `player-tray-repeat-${idSuffix ?? "default"}`
            : undefined
        }
      >
        <RepeatIcon variant={isRepeatMode ? "filled" : "outline"} size={24} />
      </IconButton>
      {enableTooltips && (
        <Tooltip
          id={`player-tray-repeat-${idSuffix ?? "default"}`}
          place="top"
          delayShow={TOOLTIP_DELAY_MS}
          content={t("components.remote_control.repeat")}
        />
      )}

      <IconButton
        aria-label={t("components.remote_control.shuffle")}
        aria-pressed={isShuffleMode}
        onClick={onShuffle}
        data-tooltip-id={
          enableTooltips
            ? `player-tray-shuffle-${idSuffix ?? "default"}`
            : undefined
        }
      >
        <ShuffleIcon variant={isShuffleMode ? "filled" : "outline"} size={24} />
      </IconButton>
      {enableTooltips && (
        <Tooltip
          id={`player-tray-shuffle-${idSuffix ?? "default"}`}
          place="top"
          delayShow={TOOLTIP_DELAY_MS}
          content={t("components.remote_control.shuffle")}
        />
      )}
    </ColumnControls>
  );
};

interface SpeedControlProps {
  onSlower: () => void;
  onFaster: () => void;
  enableTooltips?: boolean;
  slowerIcon: React.ReactNode;
  fasterIcon: React.ReactNode;
}

const SpeedControl: React.FC<SpeedControlProps> = ({
  onSlower,
  onFaster,
  enableTooltips,
  slowerIcon,
  fasterIcon,
}) => {
  const { t } = useTranslation();
  const handleSlower = () => {
    onSlower();
  };
  const handleFaster = () => {
    onFaster();
  };
  return (
    <SpeedWrapper>
      <IconButton
        aria-label={t("components.remote_control.playback_slower")}
        onClick={handleSlower}
        data-tooltip-id={enableTooltips ? "player-tray-slower" : undefined}
      >
        {slowerIcon}
      </IconButton>
      {enableTooltips && (
        <Tooltip
          id="player-tray-slower"
          place="top"
          delayShow={TOOLTIP_DELAY_MS}
          content={t("components.remote_control.playback_slower")}
        />
      )}
      <IconButton
        aria-label={t("components.remote_control.playback_faster")}
        onClick={handleFaster}
        data-tooltip-id={enableTooltips ? "player-tray-faster" : undefined}
      >
        {fasterIcon}
      </IconButton>
      {enableTooltips && (
        <Tooltip
          id="player-tray-faster"
          place="top"
          delayShow={TOOLTIP_DELAY_MS}
          content={t("components.remote_control.playback_faster")}
        />
      )}
    </SpeedWrapper>
  );
};

const TrayContainer = styled(motion.div)`
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  z-index: 1000;
  background:
    ${EDGE_BEVEL} 0 0 / 100% ${TRAY_EDGE_PX}px no-repeat,
    ${EDGE_CAST_SHADOW} 0 ${TRAY_EDGE_PX}px / 100% 10px no-repeat,
    ${TRAY_COLORS.DARK_TAUPE};
  border-top: ${TRAY_EDGE_PX}px solid transparent;
  background-origin: border-box;
  box-shadow: 0 -8px 32px rgba(0, 0, 0, 0.8);
  padding: 1rem 2.5rem;

  @media (max-width: ${DEVICES.MOBILE_S}) {
    justify-content: center;
    padding: 1rem 1.25rem;
  }
`;

const Content = styled.div`
  display: flex;
  max-width: 1024px;
  width: 100%;
  margin: 0 auto;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;

  @media (max-width: ${DEVICES.TABLET}) {
    flex-wrap: wrap;
  }
`;

const LeftSection = styled.div`
  display: flex;
  align-items: center;
  gap: 1.5rem;
  width: 60%;

  @media (max-width: ${DEVICES.TABLET}) {
    width: 100%;
  }
`;

const CenterSection = styled(Row)`
  justify-content: center;
  align-items: center;
  gap: 1rem;
  margin: 0;
  min-width: 0;

  @media (max-width: ${DEVICES.MOBILE_S}) {
    justify-content: flex-start;
  }
`;

const RightSection = styled.div`
  display: flex;
  justify-content: flex-end;
  align-items: center;
  min-width: 0;

  @media (max-width: 1036px) {
    justify-content: flex-start;
  }

  @media (max-width: 768px) {
    justify-content: flex-end;
  }
`;

const CenterRightRow = styled.div`
  display: flex;
  gap: 3.5em;
  min-width: 0;
  align-items: center;

  @media (max-width: ${DEVICES.MOBILE_S}) {
    justify-content: space-between;
    width: 100%;
  }
`;

const Artwork = styled.img`
  width: 96px;
  height: 54px;
  object-fit: cover;
  border-radius: 2px;
  background: ${(p) => p.theme.colorBackgroundQuaternary};
  cursor: pointer;
`;

const shimmer = keyframes`
  0% { background-position: -200px 0; }
  100% { background-position: 200px 0; }
`;

const SkeletonBase = styled.div`
  background: ${(p) => p.theme.colorBackgroundQuaternary};
  background-image: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0) 0px,
    rgba(255, 255, 255, 0.08) 40px,
    rgba(255, 255, 255, 0) 80px
  );
  background-size: 200px 100%;
  animation: ${shimmer} 1.2s ease-in-out infinite;
  border-radius: 4px;
`;

const SkeletonArtwork = styled(SkeletonBase)`
  width: 96px;
  height: 54px;
  border-radius: 2px;
`;

const SkeletonTitle = styled(SkeletonBase)`
  width: 160px;
  height: 20px;
`;

const SkeletonMeta = styled(SkeletonBase)`
  width: 120px;
  height: 16px;
  margin-top: 6px;
`;

const TrackInfo = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 0;
  width: 100%;
`;

const TrackInfoRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  width: 100%;
  gap: 1rem;
`;

const TrackInfoLeft = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
`;

const TrackInfoRight = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  justify-content: flex-start;
  gap: 0.25rem;
  flex-shrink: 0;
`;

const TimecodeText = styled(Text)`
  font-size: 1rem;
  font-weight: 600;
  color: ${(p) => p.theme.colorPrimary};
  white-space: nowrap;
`;

const FpsText = styled(Text)`
  font-size: 0.875rem;
  color: ${(p) => p.theme.colorPrimary};
  white-space: nowrap;
`;

const TrackTitle = styled(Text)`
  font-size: 1.2rem;
  font-weight: 700;
  color: ${(p) => p.theme.colorPrimary};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
  display: block;
  max-width: 100%;

  &:hover {
    opacity: 1;
  }
`;

const TrackMeta = styled(Text)`
  font-size: 1rem;
  color: ${(p) => p.theme.textPrimaryColor};
  cursor: pointer;

  &:hover {
    opacity: 0.8;
  }
`;

const SpeedWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
`;

const IconButton = styled.button`
  background: transparent;
  border: 0;
  padding: 0.25rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s ease-in-out;
  color: rgb(252, 217, 183);

  &:hover {
    color: rgb(0, 208, 219);
  }
`;

const ControlsGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const ColumnControls = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
`;

const TrayReopenButton = styled(motion.button)`
  position: fixed;
  right: 12px;
  bottom: 12px;
  z-index: 1000;
  background: linear-gradient(${TRAY_COLORS.LIGHT_TAUPE}, ${TRAY_COLORS.TAUPE});
  color: ${TRAY_COLORS.DARK_TAUPE};
  font-weight: 600;
  border: none;
  box-shadow:
    inset 0 1px 0 ${TRAY_COLORS.HIGHLIGHT},
    inset 0 -2px 2px ${TRAY_COLORS.SHADED_TAUPE},
    0 2px 16px rgba(0, 0, 0, 0.8);
  border-radius: 9999px;
  padding: 0.5rem 0.75rem;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;

  &:hover {
    filter: brightness(1.12);
  }
`;

const CloseButton = styled.button`
  position: absolute;
  right: 16px;
  /* Overlaps the lip by 1px, so the tab and the edge look like one piece. */
  bottom: calc(100% + ${TRAY_EDGE_PX - 1}px);
  display: inline-flex;
  background: ${TRAY_COLORS.LIGHT_TAUPE};
  box-shadow: inset 0 1px 0 ${TRAY_COLORS.HIGHLIGHT};
  color: ${TRAY_COLORS.DARK_TAUPE};
  border: none;
  border-radius: 8px 8px 0 0;
  padding: 0.25rem 1rem 0;
  cursor: pointer;

  &:hover {
    filter: brightness(1.12);
  }
`;

export default PlayerTray;
