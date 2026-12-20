import { test as base, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { API_RESPONSES, SESSION_ENDPOINT } from "./api-responses";
import { user } from "./sample-data";
import { API_URL, APP_URL, MEDIA_URL, SOCKET_URL } from "./urls";

const PIXEL = Buffer.from(
  "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
  "base64",
);

// Third parties the app loads on every page. They are blocked: the pages have
// to work without them. Bugsnag's error reports go to another address, so an
// error the app reports still fails the test.
const BLOCKED_ORIGINS = [
  "https://fonts.googleapis.com",
  "https://cdnjs.cloudflare.com",
  "https://www.googletagmanager.com",
];

const isBugsnagUsage = ({ hostname }: URL) =>
  hostname === "sessions.bugsnag.com" || hostname.endsWith(".otlp.bugsnag.com");

type Options = { signedIn: boolean };

const mockNetwork = (
  page: Page,
  { signedIn }: Options,
  onProblem: (problem: string) => void,
) =>
  page.route("**/*", (route) => {
    const request = route.request();
    const url = new URL(request.url());

    if (url.origin === APP_URL) return route.continue();
    if (url.origin === MEDIA_URL) {
      return route.fulfill({ contentType: "image/gif", body: PIXEL });
    }
    if (BLOCKED_ORIGINS.includes(url.origin)) return route.abort();
    if (isBugsnagUsage(url)) return route.fulfill({ status: 202 });

    const endpoint = `${request.method()} ${url.pathname}`;
    if (url.origin === API_URL) {
      if (endpoint === SESSION_ENDPOINT && !signedIn) {
        return route.fulfill({ status: 401, json: { success: false } });
      }
      const data =
        endpoint === SESSION_ENDPOINT ? { user } : API_RESPONSES[endpoint];
      if (data) return route.fulfill({ json: { success: true, data } });
    }

    onProblem(`request without a mock: ${request.method()} ${url.href}`);
    return route.abort();
  });

/** Accepts the Socket.IO connection and then stays silent. */
const mockSocket = (page: Page) =>
  page.routeWebSocket(`${SOCKET_URL}/**`, (socket) => {
    socket.onMessage((message) => {
      const namespace = /^40(\/[^,]+,)/.exec(String(message))?.[1];
      if (namespace) socket.send(`40${namespace}{"sid":"smoke-test"}`);
    });
    socket.send(
      `0${JSON.stringify({
        sid: "smoke-test",
        upgrades: [],
        pingInterval: 25_000,
        pingTimeout: 20_000,
        maxPayload: 1_000_000,
      })}`,
    );
  });

const watchForErrors = (page: Page, onProblem: (problem: string) => void) => {
  page.on("pageerror", (error) =>
    onProblem(`uncaught error: ${error.stack ?? error.message}`),
  );
  // The router catches render crashes, so they only reach the console. Errors
  // at other addresses are failed requests, which the mocked network handles.
  page.on("console", (message) => {
    if (message.type() !== "error") return;
    const { url } = message.location();
    if (!url.startsWith(APP_URL)) return;
    onProblem(`console error: ${message.text()} (${url})`);
  });
};

/**
 * `page` with a mocked API. The test fails if the page throws, logs an error
 * or sends a request that has no mock.
 */
export const test = base.extend<Options>({
  signedIn: [true, { option: true }],
  page: async ({ page, signedIn }, provide) => {
    const problems: string[] = [];
    const onProblem = (problem: string) => problems.push(problem);

    watchForErrors(page, onProblem);
    await mockNetwork(page, { signedIn }, onProblem);
    await mockSocket(page);

    await provide(page);

    await page.waitForLoadState("networkidle");
    expect(problems).toEqual([]);
  },
});

export { expect };
