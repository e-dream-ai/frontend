import { useCallback, useRef, useState } from "react";
import { toast } from "react-toastify";
import Bugsnag from "@bugsnag/js";
import { useCreatePlaylist } from "@infinidream/shared/api/playlist/mutation/useCreatePlaylist";
import { useUpdatePlaylist } from "@infinidream/shared/api/playlist/mutation/useUpdatePlaylist";
import {
  ADD_PLAYLIST_ITEMS_BATCH_SIZE,
  useAddPlaylistItems,
} from "@infinidream/shared/api/playlist/mutation/useAddPlaylistItems";
import { fetchAllPlaylistItems } from "@infinidream/shared/api/playlist/query/usePlaylistItems";
import type { EditorProjectPlaylistRef } from "@infinidream/shared/types/editor-project.types";
import type { StudioMode } from "@infinidream/shared/types/flow.types";
import { SAVE_ADAPTERS } from "../utils/save-adapters";

export type PlaylistSaveStatus = "idle" | "saving";

type Options = {
  mode: StudioMode;
  playlist: EditorProjectPlaylistRef | null;
  attachPlaylist: (next: EditorProjectPlaylistRef) => Promise<boolean>;
  fallbackName?: string;
};

export const useEditorProjectPlaylist = ({
  mode,
  playlist,
  attachPlaylist,
  fallbackName = "",
}: Options) => {
  const adapter = SAVE_ADAPTERS[mode];
  const createPlaylist = useCreatePlaylist();
  const updatePlaylist = useUpdatePlaylist();
  const addPlaylistItems = useAddPlaylistItems();

  const [status, setStatus] = useState<PlaylistSaveStatus>("idle");
  const [pendingName, setPendingName] = useState("");
  const pendingNameRef = useRef("");
  // A rename just sent, which a save straight after it should report rather
  // than the name `playlist` still holds.
  const renamedToRef = useRef<string | null>(null);

  const pushDreams = useCallback(
    async (playlistUuid: string) => {
      const wanted = adapter.pendingDreamUuids();
      if (wanted.length === 0) return;

      const existing = await fetchAllPlaylistItems(playlistUuid);
      const present = new Set(
        existing
          .map((item) => item.dreamItem?.uuid)
          .filter((uuid): uuid is string => Boolean(uuid)),
      );
      const dreamUuids = wanted.filter((uuid) => !present.has(uuid));

      for (
        let offset = 0;
        offset < dreamUuids.length;
        offset += ADD_PLAYLIST_ITEMS_BATCH_SIZE
      ) {
        const batch = dreamUuids.slice(
          offset,
          offset + ADD_PLAYLIST_ITEMS_BATCH_SIZE,
        );
        await addPlaylistItems.mutateAsync({
          playlistUUID: playlistUuid,
          items: batch.map((uuid) => ({ type: "dream" as const, uuid })),
        });
      }
    },
    [adapter, addPlaylistItems],
  );

  const createAndSave = useCallback(
    async (name: string) => {
      setStatus("saving");
      let trimmed = name.trim() || fallbackName;
      let next;

      try {
        if (!trimmed) trimmed = await adapter.defaultName();
        const created = await createPlaylist.mutateAsync({ name: trimmed });
        next = created.data?.playlist;
        if (!next) throw new Error("No playlist in create response");

        const attached = await attachPlaylist({
          uuid: next.uuid,
          name: next.name,
        });
        if (!attached) throw new Error("Could not link the playlist");

        adapter.link(next.uuid);
        pendingNameRef.current = "";
        setPendingName("");
      } catch (error) {
        Bugsnag.notify(error as Error);
        toast.error(
          trimmed
            ? `Could not save "${trimmed}". Try again.`
            : "Could not save. Try again.",
        );
        setStatus("idle");
        return;
      }

      try {
        await pushDreams(next.uuid);
        toast.success(`Saved to ${next.name}`);
      } catch (error) {
        Bugsnag.notify(error as Error);
        toast.error(`${next.name} was created, but adding the dreams failed.`);
      } finally {
        setStatus("idle");
      }
    },
    [adapter, attachPlaylist, createPlaylist, fallbackName, pushDreams],
  );

  const save = useCallback(async () => {
    if (!playlist) {
      await createAndSave(pendingNameRef.current);
      return;
    }

    const name = renamedToRef.current ?? playlist.name;
    setStatus("saving");
    try {
      await pushDreams(playlist.uuid);
      toast.success(`Saved to ${name}`);
    } catch (error) {
      Bugsnag.notify(error as Error);
      toast.error(`Could not add the dreams to ${name}. Try again.`);
    } finally {
      setStatus("idle");
    }
  }, [createAndSave, playlist, pushDreams]);

  const renamePlaylist = useCallback(
    async (name: string) => {
      const trimmed = name.trim();
      if (!playlist || !trimmed || trimmed === playlist.name) return;

      const previous = playlist;
      renamedToRef.current = trimmed;
      void attachPlaylist({ uuid: playlist.uuid, name: trimmed });

      try {
        await updatePlaylist.mutateAsync({
          uuid: playlist.uuid,
          values: { name: trimmed },
        });
      } catch (error) {
        Bugsnag.notify(error as Error);
        toast.error(`Could not rename to "${trimmed}". Try again.`);
        void attachPlaylist(previous);
      } finally {
        renamedToRef.current = null;
      }
    },
    [attachPlaylist, playlist, updatePlaylist],
  );

  const setName = useCallback(
    (next: string) => {
      if (playlist) {
        void renamePlaylist(next);
        return;
      }
      pendingNameRef.current = next;
      setPendingName(next);
    },
    [playlist, renamePlaylist],
  );

  return {
    status,
    name: playlist?.name ?? (pendingName || fallbackName),
    setName,
    save,
  };
};
