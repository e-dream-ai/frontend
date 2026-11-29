import { beforeEach, describe, expect, it } from "vitest";
import type { DeforumSettings } from "@infinidream/shared/types/deforum.types";
import {
  DEFORUM_HISTORY_MAX_BYTES,
  selectDeforumProject,
  useDeforumStore,
} from "./deforum.store";
import {
  deforumPlaylistDreams,
  isRenderBehind,
  resolveDeforumTargets,
} from "../components/pages/studio/utils/deforum-targets";

const store = () => useDeforumStore.getState();

beforeEach(() => store().resetDeforum());

describe("deforum store", () => {
  it("seeds a new clip from the selected one with its own seed and prompt rows", () => {
    store().addClip();
    const first = store().clips[0];
    store().setClipSettings([first.id], {
      prompts: [{ id: "p", frame: 0, text: "moths" }],
      maxFrames: 3000,
    });
    store().addClip();

    const [a, b] = store().clips;
    expect(b.settings.maxFrames).toBe(3000);
    expect(b.settings.prompts[0].text).toBe("moths");
    expect(b.settings.seed).not.toBe(a.settings.seed);
    expect(b.settings.prompts[0]).not.toBe(a.settings.prompts[0]);
    expect(store().selectedIds).toEqual([b.id]);
  });

  it("writes a prompt edit to every selected clip without sharing rows", () => {
    store().addClip();
    store().addClip();
    store().selectAllClips();
    const ids = store().selectedIds;
    store().setClipSettings(ids, {
      prompts: [{ id: "p", frame: 10, text: "same" }],
    });
    const [a, b] = store().clips;
    expect(a.settings.prompts).toEqual(b.settings.prompts);
    expect(a.settings.prompts[0]).not.toBe(b.settings.prompts[0]);
  });

  it("tracks test and final renders separately by dream uuid", () => {
    store().addClip();
    const clip = store().clips[0];
    store().recordRender(clip.id, "test", {
      dreamUuid: "t1",
      createdAt: 1,
      settings: clip.settings,
    });
    store().recordRender(clip.id, "final", {
      dreamUuid: "f1",
      createdAt: 2,
      settings: clip.settings,
    });
    store().updateRenderStatus("t1", "processed");
    store().updateRenderStatus("f1", "processing", 40);

    const after = store().clips[0];
    expect(after.test).toMatchObject({ status: "processed" });
    expect(after.final).toMatchObject({ status: "processing", progress: 40 });
  });

  it("keeps the first prompt at frame 0", () => {
    store().addClip();
    const clip = store().clips[0];
    store().setClipSettings([clip.id], {
      prompts: [
        { id: "a", frame: 40, text: "first" },
        { id: "b", frame: 90, text: "second" },
      ],
    });
    expect(store().clips[0].settings.prompts.map((p) => p.frame)).toEqual([
      0, 90,
    ]);
  });

  it("keeps a render current through a save and reload", () => {
    store().addClip();
    const clip = store().clips[0];
    store().setClipSettings([clip.id], {
      prompts: [{ id: "p", frame: 0, text: "moths" }],
    });
    const edited = store().clips[0];
    store().recordRender(edited.id, "final", {
      dreamUuid: "f1",
      createdAt: 1,
      settings: edited.settings,
      status: "processed",
    });

    const jsonbOrder = (value: object) =>
      Object.fromEntries(
        Object.entries(value).sort(
          ([a], [b]) => a.length - b.length || (a < b ? -1 : 1),
        ),
      );
    const saved = selectDeforumProject(store());
    const [savedClip] = saved.clips;
    const renderSettings: Partial<DeforumSettings> = {
      ...savedClip.final!.settings,
    };
    delete renderSettings.fps;
    store().restoreDeforum({
      ...saved,
      clips: [
        {
          ...savedClip,
          settings: jsonbOrder(savedClip.settings) as DeforumSettings,
          final: {
            ...savedClip.final!,
            settings: jsonbOrder(renderSettings) as DeforumSettings,
          },
        },
      ],
    });

    expect(isRenderBehind(store().clips[0], "final")).toBe(false);
  });
});

describe("resolveDeforumTargets", () => {
  it("covers only clips behind their settings when nothing is selected", () => {
    store().addClip();
    store().addClip();
    const [a, b] = store().clips;
    store().setClipSettings([a.id, b.id], {
      prompts: [{ id: "p", frame: 0, text: "x" }],
    });
    const done = store().clips[0];
    store().recordRender(done.id, "test", {
      dreamUuid: "t1",
      createdAt: 1,
      settings: done.settings,
      status: "processed",
    });

    const ids = (kind: "test" | "final") =>
      resolveDeforumTargets(store().clips, [], kind).map((c) => c.id);
    expect(ids("test")).toEqual([b.id]);
    expect(ids("final")).toEqual([a.id, b.id]);

    // Editing a rendered clip puts it behind again.
    store().setClipSettings([a.id], { steps: 30 });
    expect(ids("test")).toEqual([a.id, b.id]);
  });

  it("reruns an explicit selection but skips clips without a prompt", () => {
    store().addClip();
    store().addClip();
    const [a, b] = store().clips;
    store().setClipSettings([a.id], {
      prompts: [{ id: "p", frame: 0, text: "x" }],
    });
    expect(
      resolveDeforumTargets(store().clips, [a.id, b.id], "final").map(
        (c) => c.id,
      ),
    ).toEqual([a.id]);
  });

  it("moves removed clips to History and puts them back where they were", () => {
    store().addClip();
    store().addClip();
    store().addClip();
    const [a, b, c] = store().clips;
    store().recordRender(b.id, "final", {
      dreamUuid: "fb",
      status: "processed",
      createdAt: 1,
      settings: b.settings,
    });

    store().removeClips([b.id]);
    expect(store().clips.map((x) => x.id)).toEqual([a.id, c.id]);
    expect(store().removedClips.map((r) => r.clip.id)).toEqual([b.id]);
    expect(deforumPlaylistDreams(store().clips)).toEqual([]);

    store().restoreClip(b.id);
    expect(store().clips.map((x) => x.id)).toEqual([a.id, b.id, c.id]);
    expect(store().removedClips).toEqual([]);
    expect(store().selectedIds).toEqual([b.id]);
    expect(deforumPlaylistDreams(store().clips)).toEqual(["fb"]);
  });

  it("restores several removed together in History order", () => {
    store().addClip();
    store().addClip();
    store().addClip();
    const ids = store().clips.map((x) => x.id);
    store().removeClips([ids[0], ids[2]]);
    for (const r of [...store().removedClips]) store().restoreClip(r.clip.id);
    expect(store().clips.map((x) => x.id)).toEqual(ids);
  });

  it("keeps History through a save and reload", () => {
    store().addClip();
    store().addClip();
    const gone = store().clips[0];
    store().removeClips([gone.id]);
    const saved = JSON.parse(JSON.stringify(selectDeforumProject(store())));
    store().resetDeforum();
    store().restoreDeforum(saved);
    expect(store().removedClips.map((r) => r.clip.id)).toEqual([gone.id]);
  });

  it("follows a render that finishes after its clip is removed", () => {
    store().addClip();
    const clip = store().clips[0];
    store().recordRender(clip.id, "test", {
      dreamUuid: "t1",
      createdAt: 1,
      settings: clip.settings,
    });
    store().removeClips([clip.id]);
    store().updateRenderStatus("t1", "processed");
    expect(store().removedClips[0].clip.test).toMatchObject({
      status: "processed",
    });
  });

  it("drops the oldest History entries past its size budget", () => {
    for (let i = 0; i < 10; i++) store().addClip();
    store().setClipSettings(
      store().clips.map((c) => c.id),
      { prompts: [{ id: "p", frame: 0, text: "x".repeat(20_000) }] },
    );
    const ids = store().clips.map((c) => c.id);
    for (const id of ids) store().removeClips([id]);

    const { removedClips } = store();
    const bytes = new TextEncoder().encode(JSON.stringify(removedClips)).length;
    expect(removedClips.length).toBeGreaterThan(0);
    expect(removedClips.length).toBeLessThan(ids.length);
    expect(bytes).toBeLessThanOrEqual(DEFORUM_HISTORY_MAX_BYTES);
    expect(removedClips[0].clip.id).toBe(ids[ids.length - 1]);
  });

  it("records a render submitted just before its clip was removed", () => {
    store().addClip();
    const clip = store().clips[0];
    store().removeClips([clip.id]);
    store().recordRender(clip.id, "test", {
      dreamUuid: "t1",
      createdAt: 1,
      settings: clip.settings,
    });
    expect(store().removedClips[0].clip.test).toMatchObject({
      dreamUuid: "t1",
      status: "queue",
    });
  });
});
