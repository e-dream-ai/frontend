import { selectFlowProject, useFlowStore } from "@/stores/flow.store";
import { selectStudioProject, useStudioStore } from "@/stores/studio.store";
import { selectEnhanceProject, useEnhanceStore } from "@/stores/enhance.store";
import type { EnhanceFormState } from "@/stores/enhance.store";
import {
  selectDeforumProject,
  useDeforumStore,
  type DeforumProjectState,
} from "@/stores/deforum.store";
import type { StudioMode } from "@infinidream/shared/types/flow.types";
import type { EditorProjectState } from "@infinidream/shared/types/editor-project.types";
import {
  fromPersistedActionState,
  fromPersistedFlowState,
  toPersistedActionState,
  toPersistedFlowState,
  type PersistedActionState,
  type PersistedFlowState,
} from "./editor-project-state";

export type EditorAdapter = {
  read: () => EditorProjectState;
  forCopy: (name: string) => EditorProjectState;
  write: (state: EditorProjectState) => void;
  reset: () => void;
  subscribe: (listener: () => void) => () => void;
  isEmpty: () => boolean;
  thumbnailDreamUuid: () => string | null;
};

const unlinkedPlaylist = (): EditorProjectState => ({
  savedPlaylistUuid: null,
  syncedPlaylistDreamUuids: [],
});

const flowAdapter: EditorAdapter = {
  forCopy: unlinkedPlaylist,
  read: () =>
    toPersistedFlowState(
      selectFlowProject(useFlowStore.getState()),
    ) as EditorProjectState,
  write: (state) => {
    // `setState` merges, so the transient view state of whatever project was
    // open survives into this one unless it is cleared here. A selection is a
    // list of indices into a transition list that no longer exists; clearing it
    // also lets the recompute below re-select the loaded flow from scratch.
    useFlowStore.setState({
      ...fromPersistedFlowState(state as PersistedFlowState),
      selectedTransitionIndices: [],
      settingsExpanded: false,
      previewLightboxOpen: false,
      previewPlayRequest: null,
    } as Partial<ReturnType<typeof useFlowStore.getState>>);
    useFlowStore.getState().reconcileStaleTransitions();
    useFlowStore.getState().recomputeTransitions();
  },
  reset: () => useFlowStore.getState().resetFlow(),
  subscribe: (listener) => useFlowStore.subscribe(listener),
  thumbnailDreamUuid: () =>
    useFlowStore.getState().referenceFrames.find((frame) => frame.dreamUuid)
      ?.dreamUuid ?? null,
  isEmpty: () => {
    const state = useFlowStore.getState();
    // There are no global settings to check any more — a prompt only exists on
    // a transition, and a transition only exists between two frames.
    return state.referenceFrames.length === 0 && state.transitions.length === 0;
  },
};

const actionAdapter: EditorAdapter = {
  forCopy: () => ({ outputPlaylistId: null }),
  read: () =>
    toPersistedActionState(
      selectStudioProject(useStudioStore.getState()),
    ) as EditorProjectState,
  write: (state) => {
    useStudioStore.setState({
      // Projects saved before history existed carry none; without this the
      // previous project's history would stay on screen.
      historyJobs: [],
      removedImages: [],
      removedActions: [],
      ...(fromPersistedActionState(state as PersistedActionState) as Parameters<
        typeof useStudioStore.setState
      >[0]),
      // A pending re-render pick belongs to the project being left.
      rerenderCombos: new Set<string>(),
    });
  },
  reset: () => useStudioStore.getState().resetSession(),
  subscribe: (listener) => useStudioStore.subscribe(listener),
  thumbnailDreamUuid: () =>
    useStudioStore
      .getState()
      .images.find((image) => image.status === "processed")?.uuid ?? null,
  isEmpty: () => {
    const state = useStudioStore.getState();
    return state.images.length === 0 && state.actions.length === 0;
  },
};

const enhanceAdapter: EditorAdapter = {
  forCopy: (name) => ({ nameOverride: name }),
  read: () =>
    selectEnhanceProject(useEnhanceStore.getState()) as EditorProjectState,
  write: (state) =>
    useEnhanceStore
      .getState()
      .restoreEnhance(state as Partial<EnhanceFormState>),
  reset: () => useEnhanceStore.getState().resetEnhance(),
  subscribe: (listener) => useEnhanceStore.subscribe(listener),
  thumbnailDreamUuid: () => null,
  isEmpty: () => !useEnhanceStore.getState().sourcePlaylist,
};

const deforumAdapter: EditorAdapter = {
  forCopy: unlinkedPlaylist,
  read: () =>
    selectDeforumProject(useDeforumStore.getState()) as EditorProjectState,
  write: (state) =>
    useDeforumStore
      .getState()
      .restoreDeforum(state as Partial<DeforumProjectState>),
  reset: () => useDeforumStore.getState().resetDeforum(),
  subscribe: (listener) => useDeforumStore.subscribe(listener),
  thumbnailDreamUuid: () => {
    const clip = useDeforumStore
      .getState()
      .clips.find((c) => c.final?.status === "processed");
    return clip?.final?.dreamUuid ?? null;
  },
  isEmpty: () => {
    const { clips, removedClips } = useDeforumStore.getState();
    return clips.length === 0 && removedClips.length === 0;
  },
};

export const EDITOR_ADAPTERS: Record<StudioMode, EditorAdapter> = {
  flow: flowAdapter,
  action: actionAdapter,
  enhance: enhanceAdapter,
  deforum: deforumAdapter,
};
