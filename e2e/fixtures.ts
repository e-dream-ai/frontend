import { test as base, expect } from "@playwright/test";
import type { BrowserContext } from "@playwright/test";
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
type Report = (problem: string) => void;

const mockNetwork = (
  context: BrowserContext,
  signedIn: boolean,
  report: Report,
) =>
  context.route(
    (url) => url.origin !== APP_URL,
    (route, request) => {
      const url = new URL(request.url());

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

      report(`request without a mock: ${request.method()} ${url.href}`);
      return route.abort();
    },
  );

/** Accepts the Socket.IO connection and then stays silent. */
const mockSocket = (context: BrowserContext) =>
  context.routeWebSocket(`${SOCKET_URL}/**`, (socket) => {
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

const watchForErrors = (context: BrowserContext, report: Report) => {
  context.on("weberror", (webError) => {
    const error = webError.error();
    report(`uncaught error: ${error.stack ?? error.message}`);
  });
  // The router catches render crashes, so they only reach the console. Errors
  // at other addresses are failed requests, which the mocked network handles.
  context.on("console", (message) => {
    if (message.type() !== "error") return;
    const { url } = message.location();
    if (!url.startsWith(APP_URL)) return;
    report(`console error: ${message.text()} (${url})`);
  });
};

/**
 * Every page of the test gets a mocked API. The test fails if a page throws,
 * logs an error or sends a request that has no mock.
 */
export const test = base.extend<Options>({
  signedIn: [true, { option: true }],
  context: async ({ context, signedIn }, provide) => {
    const problems: string[] = [];
    const report: Report = (problem) => problems.push(problem);

    watchForErrors(context, report);
    await mockNetwork(context, signedIn, report);
    await mockSocket(context);

    await provide(context);

    expect(problems).toEqual([]);
  },
});

export { expect };
