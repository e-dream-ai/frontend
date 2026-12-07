import type React from "react";
import { Button } from "@/components/shared";
import { useTranslation } from "react-i18next";
import {
  ControlContainer,
  Row,
  TopControls,
  ButtonGroup,
} from "./remote-control.styled";
import { REMOTE_CONTROLS } from "@infinidream/shared/constants/remote-control.constants";
import type { RemoteControlEvent } from "@infinidream/shared/types/remote-control.types";

export interface ControlContainerDesktopProps {
  onSend: (event: RemoteControlEvent) => () => void;
  disabled?: boolean;
}

const ROW_1 = [REMOTE_CONTROLS.HELP, REMOTE_CONTROLS.STATUS];

const ROW_2 = [
  REMOTE_CONTROLS.SET_SPEED_1,
  REMOTE_CONTROLS.SET_SPEED_2,
  REMOTE_CONTROLS.SET_SPEED_3,
  REMOTE_CONTROLS.SET_SPEED_4,
  REMOTE_CONTROLS.SET_SPEED_5,
  REMOTE_CONTROLS.SET_SPEED_6,
  REMOTE_CONTROLS.SET_SPEED_7,
  REMOTE_CONTROLS.SET_SPEED_8,
  REMOTE_CONTROLS.SET_SPEED_9,
  REMOTE_CONTROLS.PAUSE_1,
];

export const ControlContainerDesktop: React.FC<
  ControlContainerDesktopProps
> = ({ onSend, disabled = false }) => {
  const { t } = useTranslation();

  return (
    <ControlContainer>
      <TopControls>
        {ROW_1.map((control) => (
          <Button
            key={control.event}
            buttonType="tertiary"
            size="sm"
            fontSize="0.8rem"
            textTransform="none"
            onClick={onSend(control.event)}
            disabled={disabled}
          >
            {control.key +
              " " +
              t(`components.remote_control.${control.event}`)}
          </Button>
        ))}
      </TopControls>

      <Row>
        {ROW_2.map((control) => (
          <Button
            key={control.event}
            buttonType="tertiary"
            size="sm"
            fontSize="0.8rem"
            textTransform="none"
            onClick={onSend(control.event)}
            disabled={disabled}
          >
            {control.key +
              " " +
              t(`components.remote_control.${control.event}`)}
          </Button>
        ))}
      </Row>

      <Row className="row-3">
        <ButtonGroup>
          <Button
            buttonType="tertiary"
            size="sm"
            fontSize="0.8rem"
            textTransform="none"
            onClick={onSend(REMOTE_CONTROLS.BRIGHTER.event)}
            disabled={disabled}
          >
            {REMOTE_CONTROLS.BRIGHTER.key +
              " " +
              t(`components.remote_control.${REMOTE_CONTROLS.BRIGHTER.event}`)}
          </Button>
          <Button
            buttonType="tertiary"
            size="sm"
            fontSize="0.8rem"
            textTransform="none"
            onClick={onSend(REMOTE_CONTROLS.DARKER.event)}
            disabled={disabled}
          >
            {REMOTE_CONTROLS.DARKER.key +
              " " +
              t(`components.remote_control.${REMOTE_CONTROLS.DARKER.event}`)}
          </Button>
          <Button
            buttonType="tertiary"
            size="sm"
            fontSize="0.8rem"
            textTransform="none"
            onClick={onSend(REMOTE_CONTROLS.WEB.event)}
            disabled={disabled}
          >
            {REMOTE_CONTROLS.WEB.key +
              " " +
              t(`components.remote_control.${REMOTE_CONTROLS.WEB.event}`)}
          </Button>
          <Button
            buttonType="tertiary"
            size="sm"
            fontSize="0.8rem"
            textTransform="none"
            onClick={onSend(REMOTE_CONTROLS.REPORT.event)}
            disabled={disabled}
          >
            {REMOTE_CONTROLS.REPORT.key +
              " " +
              t("components.remote_control.flag")}
          </Button>
        </ButtonGroup>

        <ButtonGroup>
          <Button
            buttonType="tertiary"
            size="sm"
            fontSize="0.8rem"
            textTransform="none"
            onClick={onSend(REMOTE_CONTROLS.BACKWARD.event)}
            disabled={disabled}
          >
            {REMOTE_CONTROLS.BACKWARD.key +
              " " +
              t(`components.remote_control.${REMOTE_CONTROLS.BACKWARD.event}`)}
          </Button>
          <Button
            buttonType="tertiary"
            size="sm"
            fontSize="0.8rem"
            textTransform="none"
            onClick={onSend(REMOTE_CONTROLS.PAUSE_2.event)}
            disabled={disabled}
          >
            {REMOTE_CONTROLS.PAUSE_2.key +
              " " +
              t(`components.remote_control.${REMOTE_CONTROLS.PAUSE_2.event}`)}
          </Button>
          <Button
            buttonType="tertiary"
            size="sm"
            fontSize="0.8rem"
            textTransform="none"
            onClick={onSend(REMOTE_CONTROLS.FORWARD.event)}
            disabled={disabled}
          >
            {REMOTE_CONTROLS.FORWARD.key +
              " " +
              t(`components.remote_control.${REMOTE_CONTROLS.FORWARD.event}`)}
          </Button>
        </ButtonGroup>
      </Row>
    </ControlContainer>
  );
};
