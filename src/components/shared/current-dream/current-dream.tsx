import { useEffect } from "react";
import { Column, ItemCardList, ItemCard, Text, Row } from "@/components/shared";
import { Spinner } from "@/components/shared/spinner/spinner";
import {
  NEW_REMOTE_CONTROL_EVENT,
  REMOTE_CONTROLS,
} from "@infinidream/shared/constants/remote-control.constants";
import useSocketEventListener from "@infinidream/shared/hooks/useSocketEventListener";
import {
  RemoteControlAction,
  RemoteControlEventData,
} from "@infinidream/shared/types/remote-control.types";
import { getRemoteControlEvent } from "@infinidream/shared/utils/remote-control.util";
import { useTranslation } from "react-i18next";
import { ItemCardSkeleton } from "../item-card/item-card";
import { useTheme } from "styled-components";
import { useWebClient } from "@infinidream/shared/hooks/useWebClient";
import useAuth from "@infinidream/shared/hooks/useAuth";
import useStatusCallback from "@/hooks/useStatusCallback";
import { useDesktopClient } from "@infinidream/shared/hooks/useDesktopClient";
import { IS_WEB_CLIENT_ACTIVE } from "@infinidream/shared/constants/web-client.constants";

export const CurrentDream = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const { user, currentDream, isLoadingCurrentDream, refreshCurrentDream } =
    useAuth();
  const { setWebPlayerAvailable } = useWebClient();
  const { isActive } = useDesktopClient();

  const handleRemoteControlEvent = async (
    data?: RemoteControlEventData,
  ): Promise<void | undefined> => {
    const event: RemoteControlAction | undefined = getRemoteControlEvent(
      data?.event,
    );

    if (!event) {
      return;
    }

    if (event.event === REMOTE_CONTROLS.PLAYING.event) {
      refreshCurrentDream();
    }
  };

  /**
   * Handle new remote control events from the server for dream on profile
   */
  useSocketEventListener<RemoteControlEventData>(
    NEW_REMOTE_CONTROL_EVENT,
    handleRemoteControlEvent,
  );

  useStatusCallback(
    isActive,
    {
      onActive: () => {
        if (IS_WEB_CLIENT_ACTIVE && user) {
          setWebPlayerAvailable(false);
        }
      },
      onInactive: () => {
        if (IS_WEB_CLIENT_ACTIVE && user) {
          setWebPlayerAvailable(true);
        }
      },
    },
    {},
    // Add user to deps to refresh callbacks when user logs in
    [user],
  );

  // update current dream on component mount
  useEffect(() => {
    refreshCurrentDream();
  }, [refreshCurrentDream]);

  return (
    <Column mb="2rem">
      <Row justifyContent="space-between" mb="0">
        <Text mb="1rem" fontSize="1rem" fontWeight={600}>
          {t("components.current_dream.title")}
        </Text>
      </Row>
      {isLoadingCurrentDream ? (
        <ItemCardSkeleton>
          <Spinner />
        </ItemCardSkeleton>
      ) : currentDream ? (
        <ItemCardList>
          <ItemCard type="dream" item={currentDream} size="sm" inline />
        </ItemCardList>
      ) : (
        <ItemCardSkeleton>
          <Text color={theme.textBodyColor}>
            {t("components.current_dream.no_current_dream")}
          </Text>
        </ItemCardSkeleton>
      )}
    </Column>
  );
};
