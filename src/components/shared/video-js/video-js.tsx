import { useVideoJs } from "@infinidream/shared/hooks/useVideoJS";
import { FC, memo, useEffect, useRef } from "react";
import {
  Controls,
  FullscreenButton,
  Gesture,
  MuteButton,
  PlayButton,
  Time,
  TimeSlider,
  VolumeSlider,
  useMediaAttach,
} from "@videojs/react";
import { VideoPlayer } from "@videojs/react/video";
import { Row, Column, Text, Button } from "@/components/shared";
import {
  ControlBar,
  ControlButton,
  VideoContainer,
  VideoWrapper,
} from "./video-js.styled";
import {
  PLAYER_POOL_SIZE,
  PRELOAD_OPTION,
} from "@infinidream/shared/constants/video-js.constants";
import { useWebClient } from "@infinidream/shared/hooks/useWebClient";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCompress,
  faExpand,
  faPause,
  faPlay,
  faTrash,
  faVolumeHigh,
  faVolumeXmark,
} from "@fortawesome/free-solid-svg-icons";

const PLAYER_IDS = Array.from(
  { length: PLAYER_POOL_SIZE },
  (_, index) => `player-${index}`,
);

type PlayerStageProps = Pick<
  ReturnType<typeof useVideoJs>,
  "videoWrapperRef" | "activePlayer" | "crossfadeMs" | "registerPlayer"
>;

export const VideoJS: FC = () => {
  const { videoWrapperRef, activePlayer, crossfadeMs, registerPlayer } =
    useVideoJs();
  const { isWebClientActive, setWebClientActive } = useWebClient();

  return (
    <Row style={{ display: isWebClientActive ? "flex" : "none" }}>
      <Column flex="auto">
        <Row justifyContent="space-between" alignItems={"center"} mb="1rem">
          <Text fontSize="1rem" fontWeight={600}>
            Web Player
          </Text>
          <Button
            type="button"
            buttonType="danger"
            size="md"
            transparent
            onClick={() => setWebClientActive(false)}
          >
            <FontAwesomeIcon icon={faTrash} />
          </Button>
        </Row>

        <PlayerStage
          videoWrapperRef={videoWrapperRef}
          activePlayer={activePlayer}
          crossfadeMs={crossfadeMs}
          registerPlayer={registerPlayer}
        />
      </Column>
    </Row>
  );
};

const PlayerStage = memo(
  ({
    videoWrapperRef,
    activePlayer,
    crossfadeMs,
    registerPlayer,
  }: PlayerStageProps) => (
    <VideoPlayer>
      <VideoWrapper ref={videoWrapperRef}>
        {PLAYER_IDS.map((id) => (
          <PlayerSlot
            key={id}
            id={id}
            isActive={id === activePlayer}
            crossfadeMs={crossfadeMs}
            registerPlayer={registerPlayer}
          />
        ))}
        <PlayerControls />
        <Gesture type="tap" action="togglePaused" pointer="mouse" />
        <Gesture type="tap" action="toggleControls" pointer="touch" />
        <Gesture type="doubletap" action="toggleFullscreen" />
      </VideoWrapper>
    </VideoPlayer>
  ),
);

type PlayerSlotProps = Pick<
  PlayerStageProps,
  "crossfadeMs" | "registerPlayer"
> & {
  id: string;
  isActive: boolean;
};

const PlayerSlot = memo(
  ({ id, isActive, crossfadeMs, registerPlayer }: PlayerSlotProps) => {
    const layerRef = useRef<HTMLDivElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const attachMedia = useMediaAttach();

    useEffect(() => {
      if (videoRef.current && layerRef.current) {
        return registerPlayer(id, videoRef.current, layerRef.current);
      }
    }, [id, registerPlayer]);

    useEffect(() => {
      if (!isActive || !attachMedia) return;

      attachMedia(videoRef.current);
      return () => attachMedia(null);
    }, [isActive, attachMedia]);

    return (
      <VideoContainer
        ref={layerRef}
        isActive={isActive}
        crossfadeMs={crossfadeMs}
      >
        <video
          ref={videoRef}
          preload={PRELOAD_OPTION}
          playsInline
          webkit-playsinline="true"
          muted
          disablePictureInPicture
        />
      </VideoContainer>
    );
  },
);

const PlayerControls: FC = () => (
  <Controls.Root>
    <ControlBar>
      <PlayButton
        render={(props, state) => (
          <ControlButton {...props}>
            <FontAwesomeIcon icon={state.paused ? faPlay : faPause} />
          </ControlButton>
        )}
      />
      <MuteButton
        render={(props, state) => (
          <ControlButton {...props}>
            <FontAwesomeIcon
              icon={state.muted ? faVolumeXmark : faVolumeHigh}
            />
          </ControlButton>
        )}
      />
      <VolumeSlider.Root className="slider volume-slider">
        <VolumeSlider.Track className="slider-track">
          <VolumeSlider.Fill className="slider-fill" />
        </VolumeSlider.Track>
        <VolumeSlider.Thumb className="slider-thumb" />
      </VolumeSlider.Root>
      <TimeSlider.Root className="slider time-slider">
        <TimeSlider.Track className="slider-track">
          <TimeSlider.Buffer className="slider-buffer" />
          <TimeSlider.Fill className="slider-fill" />
        </TimeSlider.Track>
        <TimeSlider.Thumb className="slider-thumb" />
      </TimeSlider.Root>
      <Time.Value type="remaining" />
      <FullscreenButton
        render={(props, state) => (
          <ControlButton {...props}>
            <FontAwesomeIcon icon={state.fullscreen ? faCompress : faExpand} />
          </ControlButton>
        )}
      />
    </ControlBar>
  </Controls.Root>
);
