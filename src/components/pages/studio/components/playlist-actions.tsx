import React, { useCallback } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faListUl } from "@fortawesome/free-solid-svg-icons";
import useSocket from "@infinidream/shared/hooks/useSocket";
import { usePlaybackPresence } from "@infinidream/shared/hooks/usePlaybackPresence";
import PlaylistPlay from "@infinidream/shared/icons/playlist-play";
import { emitPlayPlaylist } from "@infinidream/shared/utils/socket.util";
import { ROUTES } from "@infinidream/shared/constants/routes.constants";
import type { EditorProjectPlaylistRef } from "@infinidream/shared/types/editor-project.types";
import {
  ActionButton,
  ActionLink,
  Group,
  SaveButton,
} from "./playlist-actions.styled";

type Props = {
  playlist: EditorProjectPlaylistRef | null;
  canSave: boolean;
  saving: boolean;
  onSave: () => void;
  children?: React.ReactNode;
};

export const PlaylistActions: React.FC<Props> = ({
  playlist,
  canSave,
  saving,
  onSave,
  children,
}) => {
  const { socket } = useSocket();
  const { hasRemoteClient: hasPlaybackClient } = usePlaybackPresence();

  const handlePlay = useCallback(() => {
    if (playlist) emitPlayPlaylist(socket, playlist);
  }, [playlist, socket]);

  return (
    <Group>
      {children}
      {canSave ? (
        <SaveButton type="button" onClick={onSave} disabled={saving}>
          {saving ? "Saving..." : "Save"}
        </SaveButton>
      ) : null}

      {playlist ? (
        <>
          <ActionLink
            to={`${ROUTES.VIEW_PLAYLIST}/${playlist.uuid}`}
            target="_blank"
            rel="noopener noreferrer"
            title={`Open ${playlist.name} in a new tab`}
          >
            <FontAwesomeIcon icon={faListUl} />
            Open
          </ActionLink>
          <ActionButton
            type="button"
            onClick={handlePlay}
            disabled={!hasPlaybackClient}
            title={
              hasPlaybackClient
                ? `Play ${playlist.name} on your client`
                : "No client connected"
            }
          >
            <PlaylistPlay width="1.7em" height="1em" />
            Play
          </ActionButton>
        </>
      ) : null}
    </Group>
  );
};
