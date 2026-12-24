import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { REMOTE_CONTROLS } from "@infinidream/shared/constants/remote-control.constants";
import type { Dream } from "@infinidream/shared/types/dream.types";
import type { RemoteControlEvent } from "@infinidream/shared/types/remote-control.types";

/**
 * Sends commands to the client, except "report", which opens the report dialog
 * here. The caller renders the dialog.
 */
export const useRemoteControlCommands = (
  currentDream: Dream | undefined,
  send: (event: RemoteControlEvent) => void,
) => {
  const { t } = useTranslation();
  const [isReportOpen, setIsReportOpen] = useState(false);
  const hasCurrentDream = Boolean(currentDream?.uuid);

  const sendCommand = useCallback(
    (event: RemoteControlEvent) => {
      if (event !== REMOTE_CONTROLS.REPORT.event) {
        send(event);
        return;
      }
      if (!hasCurrentDream) {
        toast.error(t("components.current_dream.no_current_dream"));
        return;
      }
      setIsReportOpen(true);
    },
    [hasCurrentDream, send, t],
  );

  const closeReport = useCallback(() => setIsReportOpen(false), []);

  return { sendCommand, isReportOpen, closeReport };
};
