import { describe, it, expect } from "vitest";
import {
  fromPersistedActionState,
  fromPersistedFlowState,
  toPersistedActionState,
  toPersistedFlowState,
  transitionKey,
  type PersistedActionState,
} from "./editor-project-state";
import type {
  FlowReferenceFrame,
  FlowTransition,
} from "@infinidream/shared/types/flow.types";

const frame = (id: string): FlowReferenceFrame => ({
  id,
  dreamUuid: `dream-${id}`,
  imageUrl: `https://r2.example/${id}?X-Amz-Expires=1800`,
  name: id,
  uploadStatus: "uploading",
  uploadProgress: 42,
});

const transition = (
  fromFrameId: string,
  toFrameId: string,
  over: Partial<FlowTransition> = {},
): FlowTransition => ({
  fromFrameId,
  toFrameId,
  status: "processed",
  progress: 100,
  ...over,
});

describe("flow state persistence", () => {
  it("drops expiring urls and transient upload state from frames", () => {
    const persisted = toPersistedFlowState({
      referenceFrames: [frame("a")],
      transitions: [],
    });

    expect(persisted.referenceFrames[0]).not.toHaveProperty("imageUrl");
    expect(persisted.referenceFrames[0]).not.toHaveProperty("uploadStatus");
    expect(persisted.referenceFrames[0]).not.toHaveProperty("uploadProgress");
    expect(persisted.referenceFrames[0].dreamUuid).toBe("dream-a");
  });

  it("keys transitions by frame pair so inserting a frame does not shift them", () => {
    const persisted = toPersistedFlowState({
      referenceFrames: [frame("a"), frame("b")],
      transitions: [transition("a", "b", { dreamUuid: "d1" })],
    });

    const restored = fromPersistedFlowState({
      ...persisted,
      referenceFrames: [
        persisted.referenceFrames[0],
        { id: "new", name: "new" },
        persisted.referenceFrames[1],
      ],
    });

    expect(restored.transitions).toHaveLength(2);
    expect(restored.transitions[0]).toMatchObject({
      fromFrameId: "a",
      toFrameId: "new",
      status: "idle",
    });
    expect(restored.transitions[1]).toMatchObject({
      fromFrameId: "new",
      toFrameId: "b",
      status: "idle",
    });
  });

  it("round trips an unchanged flow back to the same ordered transitions", () => {
    const original = {
      referenceFrames: [frame("a"), frame("b"), frame("c")],
      transitions: [
        transition("a", "b", { dreamUuid: "d1" }),
        transition("b", "c", { dreamUuid: "d2" }),
      ],
      savedPlaylistUuid: "keep me",
    };

    const restored = fromPersistedFlowState(toPersistedFlowState(original));

    expect(restored.transitions.map((t) => t.dreamUuid)).toEqual(["d1", "d2"]);
    expect(restored.savedPlaylistUuid).toBe("keep me");
  });

  it("restores the closing transition of a looped flow", () => {
    const original = {
      referenceFrames: [frame("a"), frame("b"), frame("c")],
      transitions: [
        transition("a", "b", { dreamUuid: "d1" }),
        transition("b", "c", { dreamUuid: "d2" }),
        transition("c", "a", { dreamUuid: "d3" }),
      ],
      loop: true,
    };

    const restored = fromPersistedFlowState(toPersistedFlowState(original));

    expect(restored.transitions.map((t) => t.dreamUuid)).toEqual([
      "d1",
      "d2",
      "d3",
    ]);
  });

  it("gives every restored transition settings, including unstored gaps", () => {
    const persisted = toPersistedFlowState({
      referenceFrames: [frame("a"), frame("b")],
      transitions: [],
    });

    const restored = fromPersistedFlowState(persisted);

    expect(restored.transitions).toHaveLength(1);
    expect(restored.transitions[0].settings).toBeDefined();
  });

  it("drops the upscale a flow saved before Enhance replaced it", () => {
    const persisted = toPersistedFlowState({
      referenceFrames: [frame("a"), frame("b")],
      transitions: [transition("a", "b", { dreamUuid: "d1" })],
    });
    Object.assign(persisted.transitions[transitionKey("a", "b")], {
      uprezDreamUuid: "u1",
      uprezStatus: "processed",
      uprezProgress: 100,
    });

    const [restored] = fromPersistedFlowState(persisted).transitions;

    expect(restored.dreamUuid).toBe("d1");
    expect(restored).not.toHaveProperty("uprezDreamUuid");
    expect(restored).not.toHaveProperty("uprezStatus");
    expect(restored).not.toHaveProperty("uprezProgress");
  });
});

describe("action state persistence", () => {
  it("converts excludedCombos between Set and array", () => {
    const persisted = toPersistedActionState({
      excludedCombos: new Set(["x", "y"]),
    });

    expect(persisted.excludedCombos).toEqual(["x", "y"]);
    expect(fromPersistedActionState(persisted).excludedCombos).toBeInstanceOf(
      Set,
    );
  });

  it("drops expiring image urls and preview frames", () => {
    const persisted = toPersistedActionState({
      images: [
        {
          uuid: "i1",
          url: "https://r2.example/i1?X-Amz-Expires=1800",
          name: "i1",
          status: "processed",
          previewFrame: "data:image/png;base64,zzz",
        },
      ],
      excludedCombos: new Set(),
    });

    expect(persisted.images[0]).not.toHaveProperty("url");
    expect(persisted.images[0]).not.toHaveProperty("previewFrame");
    expect(persisted.images[0].uuid).toBe("i1");
  });

  it("drops the same volatile fields from matrix and history jobs", () => {
    const job = {
      imageId: "i1",
      actionId: "a1",
      dreamUuid: "d1",
      jobType: "ltx-i2v" as const,
      status: "processed" as const,
      progress: 100,
      ingesting: false,
      previewFrame: "data:image/jpeg;base64,zzz",
      thumbnailUrl: "https://r2.example/d1?X-Amz-Expires=1800",
      completedAt: 1,
    };

    const persisted = toPersistedActionState({
      jobs: [job],
      historyJobs: [{ ...job, dreamUuid: "d0" }],
    });

    for (const saved of [persisted.jobs[0], persisted.historyJobs?.[0]]) {
      expect(saved).not.toHaveProperty("previewFrame");
      expect(saved).not.toHaveProperty("progress");
      expect(saved).not.toHaveProperty("ingesting");
      expect(saved).not.toHaveProperty("thumbnailUrl");
      expect(saved?.completedAt).toBe(1);
    }
  });

  it("drops upscale jobs an action project saved before Enhance replaced them", () => {
    const clip = {
      imageId: "i1",
      actionId: "a1",
      jobType: "wan-i2v",
      status: "processed",
    };
    const persisted = {
      excludedCombos: [],
      images: [],
      jobs: [
        { ...clip, dreamUuid: "d1" },
        { ...clip, dreamUuid: "u1", jobType: "uprez" },
      ],
      historyJobs: [
        { ...clip, dreamUuid: "d0" },
        { ...clip, dreamUuid: "u0", jobType: "uprez" },
      ],
    } as unknown as PersistedActionState;

    const restored = fromPersistedActionState(persisted);

    const uuids = (jobs: unknown) =>
      (jobs as { dreamUuid: string }[]).map((job) => job.dreamUuid);
    expect(uuids(restored.jobs)).toEqual(["d1"]);
    expect(uuids(restored.historyJobs)).toEqual(["d0"]);
  });

  it("leaves history unset for a project saved before history existed", () => {
    const persisted = {
      excludedCombos: [],
      images: [],
      jobs: [],
    } as unknown as PersistedActionState;

    expect(fromPersistedActionState(persisted)).not.toHaveProperty(
      "historyJobs",
    );
  });

  it("opens a project saved on the removed Results tab on the Matrix", () => {
    const persisted = toPersistedActionState({ activeTab: "results" });
    expect(fromPersistedActionState(persisted).activeTab).toBe("generate");
  });

  it("keeps a saved tab that still exists", () => {
    const persisted = toPersistedActionState({ activeTab: "actions" });
    expect(fromPersistedActionState(persisted).activeTab).toBe("actions");
  });

  it("drops a saved tab it does not know, keeping the current one", () => {
    const persisted = toPersistedActionState({ activeTab: "nope" });
    expect(fromPersistedActionState(persisted)).not.toHaveProperty("activeTab");
  });
});
