import { describe, expect, it } from "vitest";
import type { Dream } from "@infinidream/shared/types/dream.types";
import type { FeedItem, VirtualPlaylist } from "@/types/feed.types";
import {
  dedupeGroupedFeedPages,
  getGroupedFeedNextPageParam,
  shouldAutoFetchGroupedFeed,
} from "./groupedFeed.helpers";

const page = (feedItems: number, virtualPlaylists: number) => ({
  success: true,
  data: {
    feedItems: Array.from({ length: feedItems }, () => ({}) as FeedItem),
    virtualPlaylists: Array.from(
      { length: virtualPlaylists },
      () => ({}) as VirtualPlaylist,
    ),
    count: 1000,
  },
});

const feed = <T>(...pages: T[]) => ({
  pages,
  pageParams: pages.map((_, i) => i),
});

describe("shouldAutoFetchGroupedFeed", () => {
  it("does nothing before the first page loads", () => {
    expect(shouldAutoFetchGroupedFeed(undefined, true, 48)).toBe(false);
    expect(shouldAutoFetchGroupedFeed(feed(), true, 48)).toBe(false);
  });

  it("loads more when one big playlist leaves a single card", () => {
    expect(shouldAutoFetchGroupedFeed(feed(page(0, 1)), true, 48)).toBe(true);
  });

  it("loads more when the last page added no cards", () => {
    expect(
      shouldAutoFetchGroupedFeed(feed(page(80, 3), page(0, 0)), true, 48),
    ).toBe(true);
  });

  it("waits for a scroll once the list is long and the last page added cards", () => {
    expect(
      shouldAutoFetchGroupedFeed(feed(page(0, 1), page(60, 2)), true, 48),
    ).toBe(false);
  });

  it("ignores virtual playlists when the view does not show them", () => {
    expect(shouldAutoFetchGroupedFeed(feed(page(0, 5)), false, 1)).toBe(true);
    expect(shouldAutoFetchGroupedFeed(feed(page(0, 5)), true, 1)).toBe(false);
  });
});

describe("getGroupedFeedNextPageParam", () => {
  const withCount = (count: number) => ({
    success: true,
    data: { feedItems: [], virtualPlaylists: [], count },
  });

  it("counts the raw items asked for, not the cards left after grouping", () => {
    // Two pages of 96 asked for; grouping shrank them to a few cards each.
    const loaded = [withCount(200), withCount(200)];
    expect(getGroupedFeedNextPageParam(loaded[1]!, loaded, 96)).toBe(2);

    const all = [...loaded, withCount(200)];
    expect(getGroupedFeedNextPageParam(all[2]!, all, 96)).toBeUndefined();
  });

  it("stops at an empty feed or a failed page", () => {
    expect(
      getGroupedFeedNextPageParam(withCount(0), [withCount(0)], 96),
    ).toBeUndefined();
    const failed = { success: false };
    expect(
      getGroupedFeedNextPageParam(failed, [withCount(500), failed], 96),
    ).toBeUndefined();
  });
});

describe("dedupeGroupedFeedPages", () => {
  const dream = (uuid: string) => ({ uuid }) as Dream;
  const playlist = (uuid: string, ...dreams: string[]) =>
    ({ uuid, dreams: dreams.map(dream) }) as VirtualPlaylist;
  const groupedPage = (...virtualPlaylists: VirtualPlaylist[]) => ({
    success: true,
    data: {
      feedItems: [{ id: virtualPlaylists.length } as FeedItem],
      virtualPlaylists,
      count: 1000,
    },
  });
  const shown = (data: ReturnType<typeof dedupeGroupedFeedPages>) =>
    data.pages.map((p) =>
      (p.data?.virtualPlaylists ?? []).map(
        (v) => `${v.uuid}:${v.dreams.map((d) => d.uuid).join("")}`,
      ),
    );

  it("shows a playlist once, where it first appears, with the dreams of every page", () => {
    const data = feed(
      groupedPage(playlist("p", "a", "b"), playlist("q", "x")),
      groupedPage(playlist("p", "b", "c"), playlist("r", "y")),
      groupedPage(playlist("q", "z"), playlist("p", "d")),
    );

    expect(shown(dedupeGroupedFeedPages(data))).toEqual([
      ["p:abcd", "q:xz"],
      ["r:y"],
      [],
    ]);
  });

  it("keeps the feed items and the rest of each page", () => {
    const data = feed(groupedPage(playlist("p", "a")), groupedPage());
    const result = dedupeGroupedFeedPages(data);

    expect(result.pageParams).toEqual([0, 1]);
    expect(result.pages.map((p) => p.data)).toEqual([
      expect.objectContaining({ feedItems: [{ id: 1 }], count: 1000 }),
      expect.objectContaining({ feedItems: [{ id: 0 }], count: 1000 }),
    ]);
  });

  it("leaves a page without data, or without playlists, alone", () => {
    const failed = { success: false };
    const noPlaylists = {
      success: true,
      data: { feedItems: [], count: 0 },
    } as unknown as ReturnType<typeof groupedPage>;
    const result = dedupeGroupedFeedPages(feed(failed, noPlaylists));

    expect(result.pages[0]).toBe(failed);
    expect(result.pages[1]?.data?.virtualPlaylists).toEqual([]);
  });

  it("does not change the cached pages", () => {
    const data = feed(
      groupedPage(playlist("p", "a")),
      groupedPage(playlist("p", "b")),
    );
    const before = structuredClone(data);
    dedupeGroupedFeedPages(data);

    expect(data).toEqual(before);
  });
});
