// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { AxiosError, AxiosHeaders } from "axios";
import type { ComponentProps, ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import { AuthContext } from "@infinidream/shared/context/auth.context";
import type { FeedItemFilterType } from "../../../types/feed.types";
import { useGroupedFeed } from "./useGroupedFeed";

type AuthValue = ComponentProps<typeof AuthContext.Provider>["value"];
type Params = Record<string, unknown> & { skip: number; take: number };

const TAKE = 96;

/** Waits out the fake network, so a request that should not come would. */
const settle = () =>
  act(() => new Promise<void>((resolve) => setTimeout(resolve, 50)));

/** Several pages load one after another, which takes longer on a busy CI. */
const eventually = (assertion: () => void) =>
  waitFor(assertion, { timeout: 5_000 });

/** A feed of `total` raw items in which every page shows `cards` cards. */
const feedOf = (total: number, cards: (skip: number) => number = () => 10) =>
  vi.fn<(params: Params) => Promise<unknown>>(async ({ skip }) => {
    if (skip >= total)
      return { feedItems: [], virtualPlaylists: [], count: total };
    return {
      feedItems: Array.from({ length: cards(skip) }, (_, i) => ({
        id: skip + i,
      })),
      virtualPlaylists: [],
      count: total,
    };
  });

describe("useGroupedFeed", () => {
  let backend: ReturnType<typeof feedOf>;
  let user: { uuid: string } | null;

  const requests = () => backend.mock.calls.map(([params]) => params);

  const render = (
    props: Partial<Parameters<typeof useGroupedFeed>[0]> = {},
  ) => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>
        <AuthContext.Provider value={{ user } as unknown as AuthValue}>
          {children}
        </AuthContext.Provider>
      </QueryClientProvider>
    );
    return renderHook(
      () => useGroupedFeed({ showVirtualPlaylists: true, ...props }),
      { wrapper },
    );
  };

  beforeEach(() => {
    user = { uuid: "user-1" };
    backend = feedOf(1000);
    axiosClient.defaults.adapter = async (config) => {
      const response = {
        status: 200,
        statusText: "",
        headers: new AxiosHeaders(),
        config,
      };
      // Like a network, answer after React has shown the fetch starting.
      await new Promise((resolve) => setTimeout(resolve, 5));
      try {
        const data = await backend(config.params as Params);
        return { ...response, data: { success: true, data } };
      } catch {
        throw new AxiosError(
          "Request failed",
          undefined,
          config as never,
          null,
          {
            ...response,
            status: 500,
            data: {},
          } as never,
        );
      }
    };
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("waits for a signed-in user", async () => {
    user = null;
    render();
    await settle();

    expect(backend).not.toHaveBeenCalled();
  });

  it.each<[FeedItemFilterType | undefined, Record<string, unknown>]>([
    [undefined, { type: undefined, orphans: undefined, onlyHidden: undefined }],
    ["all", { type: undefined, orphans: "hide", onlyHidden: undefined }],
    ["orphans", { type: undefined, orphans: "only", onlyHidden: undefined }],
    ["hidden", { type: undefined, orphans: undefined, onlyHidden: true }],
    ["dream", { type: "dream", orphans: undefined, onlyHidden: undefined }],
    [
      "playlist",
      { type: "playlist", orphans: undefined, onlyHidden: undefined },
    ],
  ])("asks for the %s filter", async (type, expected) => {
    render({ type });
    await waitFor(() => expect(backend).toHaveBeenCalled());

    expect(requests()[0]).toEqual({
      take: TAKE,
      skip: 0,
      search: undefined,
      userUUID: undefined,
      mediaType: undefined,
      ...expected,
    });
  });

  it("sends a trimmed search, and none when it is blank", async () => {
    render({ search: "  sheep ", userUUID: "u", mediaType: "video" });
    await waitFor(() => expect(backend).toHaveBeenCalled());
    expect(requests()[0]).toMatchObject({
      search: "sheep",
      userUUID: "u",
      mediaType: "video",
    });

    backend.mockClear();
    render({ search: "   " });
    await waitFor(() => expect(backend).toHaveBeenCalled());
    expect(requests()[0]?.search).toBeUndefined();
  });

  it("keeps loading until there are enough cards to scroll (67232241)", async () => {
    // Grouping leaves 10 cards a page: it takes 5 pages to pass 48.
    const { result } = render();

    await eventually(() => expect(requests()).toHaveLength(5));
    await settle();

    expect(requests().map(({ skip }) => skip)).toEqual([0, 96, 192, 288, 384]);
    expect(result.current.data?.pages).toHaveLength(5);
  });

  it("does not stall on a page that merged into what is shown (83a1e614)", async () => {
    // The second page only adds dreams to a playlist already shown.
    backend = feedOf(1000, (skip) => (skip === 96 ? 0 : 60));
    const { result } = render();
    await waitFor(() => expect(result.current.data?.pages).toHaveLength(1));
    await settle();
    expect(requests()).toHaveLength(1);

    // A scroll asks for page two, which adds no card.
    await act(() => result.current.fetchNextPage());

    await eventually(() => expect(requests()).toHaveLength(3));
    await settle();
    expect(requests()).toHaveLength(3);
  });

  it("counts only the cards the view shows", async () => {
    // 60 playlist cards a page: enough to scroll only if they are shown.
    backend = vi.fn<(params: Params) => Promise<unknown>>(async ({ skip }) => ({
      feedItems: [],
      virtualPlaylists: Array.from({ length: 60 }, (_, i) => ({
        uuid: `p${skip + i}`,
        dreams: [],
      })),
      count: 300,
    }));
    render({ showVirtualPlaylists: false });
    await eventually(() => expect(requests()).toHaveLength(4));

    backend.mockClear();
    render({ showVirtualPlaylists: true });
    await eventually(() => expect(requests()).toHaveLength(1));
    await settle();
    expect(requests()).toHaveLength(1);
  });

  it("stops at the end of the feed", async () => {
    backend = feedOf(150, () => 1);
    render();

    await eventually(() => expect(requests()).toHaveLength(2));
    await settle();
    expect(requests()).toHaveLength(2);
  });

  it("does not ask again and again for a page that fails", async () => {
    backend.mockImplementationOnce(async () => ({
      feedItems: [],
      virtualPlaylists: [],
      count: 1000,
    }));
    backend.mockRejectedValue(new Error("down"));
    const { result } = render();

    await waitFor(() => expect(result.current.isError).toBe(true));
    await settle();
    expect(requests()).toHaveLength(2);
  });

  it("shows each playlist once across pages", async () => {
    backend = vi.fn<(params: Params) => Promise<unknown>>(async ({ skip }) => ({
      feedItems: [{ id: skip }],
      virtualPlaylists: [{ uuid: "p", dreams: [{ uuid: `d${skip}` }] }],
      count: 1000,
    }));
    const { result } = render();

    await waitFor(() =>
      expect(result.current.data?.pages.length).toBeGreaterThan(1),
    );
    const playlists = result.current.data!.pages.flatMap(
      (p) => p.data?.virtualPlaylists ?? [],
    );
    expect(playlists).toHaveLength(1);
    expect(playlists[0]?.dreams.length).toBe(result.current.data!.pages.length);
  });
});
