import {
  NEW_REMOTE_CONTROL_EVENT,
  REMOTE_CONTROLS,
} from "@infinidream/shared/constants/remote-control.constants";
import useSocket from "@infinidream/shared/hooks/useSocket";
import type { Dream, Frame } from "@infinidream/shared/types/dream.types";
import { useTranslation } from "react-i18next";
import {
  ImageContainer,
  OverlayIcon,
  OverlayText,
  StyledFrameImage,
} from "./filmstrip-gallery.styled";
import { calculateTimeFromFrames } from "@/utils/dream.util";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlay } from "@fortawesome/free-solid-svg-icons";
import { useImage } from "@infinidream/shared/hooks/useImage";

const FrameImage: React.FC<{
  frame: Frame;
  dream?: Dream;
  frameWidth?: number;
}> = ({ frame, dream, frameWidth }) => {
  const { socket } = useSocket();
  const frameUrl = useImage(frame.url);

  const handlePlayDreamAtFrameNumber = () => {
    socket?.emit(NEW_REMOTE_CONTROL_EVENT, {
      event: REMOTE_CONTROLS.PLAY_DREAM.event,
      uuid: dream?.uuid,
      name: dream?.name,
      frameNumber: frame?.frameNumber,
    });
  };

  return (
    <ImageContainer onClick={handlePlayDreamAtFrameNumber}>
      <StyledFrameImage
        src={frameUrl || "/images/blank.gif"}
        frameWidth={frameWidth}
      />
      <OverlayText>
        {calculateTimeFromFrames({
          frameNumber: frame.frameNumber,
          videoFrames: dream?.processedVideoFrames,
          fps: dream?.processedVideoFPS,
        })}
      </OverlayText>
      <OverlayIcon className="filmstrip-icon">
        <FontAwesomeIcon icon={faPlay} />
      </OverlayIcon>
    </ImageContainer>
  );
};

type FilmstripProps = {
  dream?: Dream;
  frameWidth?: number;
};

export const FilmstripGallery: React.FC<FilmstripProps> = ({
  dream,
  frameWidth,
}) => {
  const { t } = useTranslation();

  if (!dream?.filmstrip?.length) {
    return <>{t("components.filmstrip.empty")}</>;
  }

  return (
    <>
      {dream?.filmstrip.map((frame) => (
        <FrameImage
          key={frame.frameNumber}
          frame={frame}
          dream={dream}
          frameWidth={frameWidth}
        />
      ))}
    </>
  );
};
