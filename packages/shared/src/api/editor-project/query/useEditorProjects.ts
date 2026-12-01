import { keepPreviousData } from "@tanstack/react-query";
import useApiQuery from "../../shared/useApiQuery";
import useAuth from "../../../hooks/useAuth";
import type { EditorProjectListFilters } from "../editor-project.keys";
import { editorProjectKeys } from "../editor-project.keys";
import type { EditorProjectSummary } from "../../../types/editor-project.types";

export const EDITOR_PROJECT_LIST_STALE_TIME = 30_000;

export type EditorProjectsResponse = {
  projects: EditorProjectSummary[];
  count: number;
};

type Params = EditorProjectListFilters & {
  enabled?: boolean;
  keepPreviousData?: boolean;
};

const buildQueryString = (filters: EditorProjectListFilters) => {
  const params = new URLSearchParams();
  if (filters.editorId) params.set("editorId", filters.editorId);
  if (filters.playlistUuid) params.set("playlistUuid", filters.playlistUuid);
  if (filters.dreamUuid) params.set("dreamUuid", filters.dreamUuid);
  if (filters.search) params.set("search", filters.search);
  if (filters.archived !== undefined) {
    params.set("archived", String(filters.archived));
  }
  if (filters.take !== undefined) params.set("take", String(filters.take));
  if (filters.skip !== undefined) params.set("skip", String(filters.skip));
  const query = params.toString();
  return query ? `?${query}` : "";
};

export const useEditorProjects = ({
  enabled = true,
  keepPreviousData: keepsPreviousData = true,
  ...filters
}: Params = {}) => {
  const { user } = useAuth();

  return useApiQuery<EditorProjectsResponse>(
    editorProjectKeys.list(filters),
    `/v2/editor-projects${buildQueryString(filters)}`,
    {
      refetchOnMount: true,
      enabled: enabled && Boolean(user),
      staleTime: EDITOR_PROJECT_LIST_STALE_TIME,
      placeholderData: keepsPreviousData ? keepPreviousData : undefined,
    },
  );
};

const useFirstEditorProject = (
  filters: EditorProjectListFilters,
  enabled: boolean,
) => {
  const query = useEditorProjects({
    ...filters,
    take: 1,
    enabled,
    keepPreviousData: false,
  });

  return { ...query, project: query.data?.data?.projects?.[0] };
};

export const useEditorProjectByPlaylist = (
  playlistUuid?: string,
  enabled = true,
) => useFirstEditorProject({ playlistUuid }, enabled && Boolean(playlistUuid));

export const useEditorProjectByDream = (dreamUuid?: string, enabled = true) =>
  useFirstEditorProject({ dreamUuid }, enabled && Boolean(dreamUuid));
