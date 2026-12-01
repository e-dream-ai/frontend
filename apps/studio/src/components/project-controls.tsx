import React from "react";
import { Archive, Search, X } from "lucide-react";
import type { StudioMode } from "@infinidream/shared/types/flow.types";
import {
  STUDIO_MODES,
  STUDIO_MODE_LABELS,
} from "@infinidream/shared/constants/studio-modes";
import {
  ArchivedButton,
  ArchivedToggle,
  Controls,
  ControlsSpacer,
  FilterButton,
  FilterToggle,
  SearchClear,
  SearchField,
  SearchIcon,
  SearchInput,
  SectionLabel,
} from "../studio-projects.page.styled";

type Props = {
  editorFilter?: StudioMode;
  onEditorFilterChange: (mode?: StudioMode) => void;
  archived: boolean;
  onArchivedChange: (archived: boolean) => void;
  search: string;
  onSearchChange: (value: string) => void;
};

export const ProjectControls: React.FC<Props> = ({
  editorFilter,
  onEditorFilterChange,
  archived,
  onArchivedChange,
  search,
  onSearchChange,
}) => (
  <Controls>
    <SectionLabel>Playlists</SectionLabel>

    <FilterToggle role="group" aria-label="Filter playlists by editor">
      <FilterButton
        type="button"
        $active={editorFilter === undefined}
        aria-pressed={editorFilter === undefined}
        onClick={() => onEditorFilterChange(undefined)}
      >
        All
      </FilterButton>
      {STUDIO_MODES.map((mode) => (
        <FilterButton
          key={mode}
          type="button"
          $active={editorFilter === mode}
          aria-pressed={editorFilter === mode}
          onClick={() => onEditorFilterChange(mode)}
        >
          {STUDIO_MODE_LABELS[mode]}
        </FilterButton>
      ))}
    </FilterToggle>

    <ArchivedToggle $active={archived}>
      <ArchivedButton
        type="button"
        $active={archived}
        aria-pressed={archived}
        onClick={() => onArchivedChange(!archived)}
      >
        <Archive size={14} strokeWidth={2.2} />
        Archived
      </ArchivedButton>
    </ArchivedToggle>

    <ControlsSpacer />

    <SearchField>
      <SearchIcon>
        <Search size={14} strokeWidth={2.2} />
      </SearchIcon>
      <SearchInput
        type="search"
        value={search}
        placeholder="Search playlists"
        aria-label="Search playlists"
        onChange={(event) => onSearchChange(event.target.value)}
      />
      {search ? (
        <SearchClear
          type="button"
          aria-label="Clear search"
          onClick={() => onSearchChange("")}
        >
          <X size={14} strokeWidth={2.4} />
        </SearchClear>
      ) : null}
    </SearchField>
  </Controls>
);
