import { useState, useMemo, useEffect, useRef } from "react";
import type { User } from "@infinidream/shared/types/auth.types";
import { isAdmin } from "@/utils/user.util";
import useAuth from "@infinidream/shared/hooks/useAuth";
import { usePlaylists } from "@infinidream/shared/api/playlist/query/usePlaylists";
import type { UseFormSetValue } from "react-hook-form";
import type { UpdateVideoPlaylistFormValues } from "@/schemas/update-video-playlist.schema";
import { useSearchParams } from "react-router-dom";
import { usePlaylist } from "@infinidream/shared/api/playlist/query/usePlaylist";
import type { Playlist } from "@infinidream/shared/types/playlist.types";

type Props = {
  setValue: UseFormSetValue<UpdateVideoPlaylistFormValues>;
};

type PlaylistOption = UpdateVideoPlaylistFormValues["playlist"];

export const usePlaylistState = ({ setValue }: Props) => {
  const { user } = useAuth();
  const isUserAdmin = useMemo(() => isAdmin(user as User), [user]);
  const [params] = useSearchParams();
  const hasSetDefaultValue = useRef(false);

  /**
   * Default playlist from navigation
   */
  const defaultPlaylistUUID = params.get("playlist") ?? undefined;
  const defaultPlaylistQuery = usePlaylist(defaultPlaylistUUID);

  /**
   * Selected playlist state
   */
  const [playlist, setPlaylist] = useState<Playlist>();
  const [playlistSearch, setPlaylistSearch] = useState<string>("");

  /**
   * playlists options data
   */

  const { data: playlistsData, isPending: isPlaylistsLoading } = usePlaylists({
    search: playlistSearch,
    scope: isUserAdmin ? "all-on-search" : "user-only",
  });

  /**
   * Playlists from search to fill select
   */
  const playlists = useMemo(
    () => playlistsData?.data?.playlists ?? [],
    [playlistsData],
  );

  /**
   * Select playlists options
   */
  const playlistsOptions = useMemo(() => {
    const options = (playlistsData?.data?.playlists ?? [])
      .filter((playlist) => playlist.name)
      .map((playlist) => ({
        label: playlist?.name ?? "-",
        value: playlist?.uuid,
      }));

    return options;
  }, [playlistsData]);

  /**
   * Sets default playlist if there's a value from navigation
   */
  useEffect(() => {
    if (
      defaultPlaylistQuery.isFetched &&
      defaultPlaylistQuery.data?.data?.playlist &&
      !hasSetDefaultValue.current
    ) {
      const dp = defaultPlaylistQuery.data.data.playlist;
      setValue("playlist", {
        label: dp.name,
        value: dp.uuid,
      });
      setPlaylist(dp);
      hasSetDefaultValue.current = true;
    } else if (!defaultPlaylistQuery.isPending) {
      hasSetDefaultValue.current = true;
    }
  }, [setValue, defaultPlaylistQuery]);

  const selectPlaylist = (option: unknown) => {
    const selected = option as PlaylistOption;
    setValue("playlist", selected);

    const foundPlaylist = playlists.find((p) => p.uuid === selected?.value);

    if (foundPlaylist) {
      setPlaylist(foundPlaylist);
    }
  };

  return {
    playlist,
    isPlaylistsLoading: isPlaylistsLoading || defaultPlaylistQuery.isPending,
    playlistsOptions,
    isUserAdmin,
    playlistSearch,
    selectPlaylist,
    setPlaylistSearch,
  };
};
