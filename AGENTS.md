# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

Run these from the repo root.

```bash
pnpm install                # Install dependencies
pnpm run dev                # Main app dev server on http://localhost:5173
pnpm run build              # Production build (tsc + vite build --mode prod)
pnpm run build:stage        # Staging build (tsc + vite build --mode stage)
pnpm run serve              # Preview the build on :4173
pnpm run test               # Run all tests (vitest, single run)
pnpm run test:watch         # Run tests in watch mode
pnpm run test:coverage      # Run all tests with coverage; details in coverage/index.html
pnpm run test:e2e           # Build the app and open its main pages in a browser (see Browser smoke test)
pnpm run type-check         # TypeScript check (the app, its tests, the browser tests and the Vite config)
pnpm run lint               # ESLint
pnpm run lint:fix           # ESLint with auto-fix
pnpm run prettier:check     # Check formatting
pnpm run prettier            # Fix formatting
```

## Repository layout

This repo is the main app: feed, playlists, dreams, remote control, profile and sign-in. It is one of three repos:

| Repo                  | What it is                                                                      |
| --------------------- | ------------------------------------------------------------------------------- |
| `e-dream-ai/frontend` | This app                                                                        |
| `e-dream-ai/studio`   | Studio: the projects page and the four editors (flow, action, enhance, deforum) |
| `e-dream-ai/shared`   | `@infinidream/shared`, the package with the code both apps use                  |

- The main app and studio build and deploy separately and run on different hosts. They never import each other. Anything both need goes into `@infinidream/shared`.
- Studio lives at the root of its own host: `/` is the projects page, `/:editorId` a new project and `/:editorId/:projectUuid` an open one. `STUDIO_ROUTES`, `buildStudioEditorPath` and `buildStudioProjectPath` in the package's `constants/routes.constants` are paths on the studio host.
- **Main app to studio:** build the URL with `studioUrl(path)` (`src/constants/studio.constants.ts`), which prefixes `VITE_STUDIO_URL`. Old `/studio/...` URLs on the main host redirect to the same path on the studio host, through the `_redirects` file the build generates and through a router fallback (`src/routes/studio-redirect.tsx`).
- **Sign-in:** only the main app has sign-in pages. Studio sends a logged-out visitor to `/signin?returnTo=<studio URL>` here. The main app stores a `returnTo` it accepts (it must be on the studio origin) and `PublicRoute` sends the user back after login (`src/utils/return-to.util.ts`). `ProtectedRoute` stores the page a signed-out visitor asked for in the same place, so signing in within 15 minutes returns them to it. It does not store `/`, and it stores nothing after the user logs out themselves.
- **Build config:** `vite.config.ts` sets the dev and preview ports, the plugins and the git build info. It reads `VITE_STUDIO_URL` and fails a build when it is missing. `pnpm type-check` also checks the Vite config and the browser tests.
- **pnpm settings** (dependency overrides, the trust policy, peer dependency rules) are in `pnpm-workspace.yaml`, not in `package.json`. pnpm waits a day before it installs a newly published version of a package. `trustPolicy: no-downgrade` refuses a version published with weaker provenance than an earlier version of the same package; `trustPolicyExclude` lists the exceptions that were checked by hand. Each override only raises the versions of one package that have a security advisory; `pnpm audit --fix` adds them.
- **Node:** `devEngines.runtime` in `package.json` makes pnpm download Node 26 and run the scripts with it, whatever Node is installed. The lockfile holds the exact version. npm and `npx` do not download it and stop with `EBADDEVENGINES` on any other Node version, so run tools with `pnpm exec <tool>`; the commit hook does.
- **Vite:** `vite.config.ts` resolves the `@/` alias with `resolve.tsconfigPaths`. `legacy.inconsistentCjsInterop` is on because `@infinidream/shared` default-imports `react-ga4` and `@ramonak/react-progress-bar` in a way Vite 8 only resolves with it; remove it once the package no longer does. The app's own default imports of CommonJS packages (`react-linkify`, `react-paginate`) go through `cjsDefault` (`src/utils/cjs-default.util.ts`) and work with or without the flag.
- **Code splitting:** every page in `src/routes/router.tsx` is loaded with `lazy()`, and `RootElement` shows `RouteLoader` while a page loads. Add a new page the same way. React, React Router, styled-components and React Query are built into one `framework` chunk. After a deploy, a tab that is still on the old build asks for page chunks that no longer exist; `reloadOnStaleChunk` (`src/utils/stale-chunk.util.ts`) reloads the page once when that happens.
- **Source maps:** a Cloudflare Pages build (`CF_PAGES=1`) that has `VITE_BUGSNAG_API_KEY` builds hidden source maps, uploads them to Bugsnag with the BugSnag CLI (`pnpm dlx`, the commit as app version) and deletes them from `dist`, so they are never served. Any other build makes no source maps. A failed upload prints a warning and does not fail the build.

## Quality Gates (CI)

These checks run on every pull request and on pushes to `main` and `stage`. All must pass before merging:

1. **ESLint** — `pnpm run lint`
2. **Type check** — `pnpm run type-check`
3. **Prettier** — `pnpm run prettier:check`
4. **Tests** — `pnpm run test:coverage`; the totals are on the run's page
5. **Build and browser smoke test** — `pnpm run test:e2e`
6. **Peer versions** — `pnpm peers check`
7. **Build of shared** — `package.json` points at `#build/main` and the lockfile pins a commit on it

Run locally before pushing:

```bash
pnpm run type-check && pnpm run prettier:check && pnpm run lint && pnpm run build
```

### Browser smoke test

`e2e/smoke.e2e.ts` opens the main pages in Chromium with Playwright. `playwright.config.ts` makes the production build, serves it on :4173 and sets the variables the build needs, so local `.env` values are not used. No backend is involved: `e2e/fixtures.ts` answers every request from `e2e/api-responses.ts` and `e2e/sample-data.ts`.

- Run `pnpm exec playwright install chromium` once before the first local run. Port 4173 must be free.
- A test fails when the page throws, logs a console error or sends a request without a mock. The failure names the request; add its response to `e2e/api-responses.ts`.
- The router shows the "not found" page for any render crash, so each test must look for something only the working page shows, such as the name of the sample dream.
- The sample data is fixed, so these tests do not notice when the real API changes.
- When a test fails in CI, the run has a `smoke-test-traces-attempt-<n>` artifact, one per attempt, kept for 7 days. Open a trace with `pnpm exec playwright show-trace <trace.zip>`.

## Pre-commit Hook

Husky + lint-staged runs on commit:

- `*.{js,jsx,ts,tsx}` → `eslint --cache --fix`
- `*.{js,jsx,ts,tsx,css,md,json}` → `prettier --write`

## Architecture

**React 19 SPA** with Vite, TypeScript (strict), React Router v7, TanStack Query v5 and styled-components v6.

### State Management (two layers)

| Layer               | Tool                                     | Purpose                                                                    |
| ------------------- | ---------------------------------------- | -------------------------------------------------------------------------- |
| Server state        | React Query v5 (`@tanstack/react-query`) | API data fetching, caching, mutations                                      |
| Global client state | React Context (8 contexts)               | Auth, socket, modals, permissions, video-js, desktop/web client, highlight |

### Shared package (`@infinidream/shared`)

`@infinidream/shared` holds the code the main app and studio both use: API hooks, auth, socket, providers, UI components, styles and the strings its own code reads. Its source, its conventions and its own `AGENTS.md` are in the `e-dream-ai/shared` repo. This app installs the compiled build from GitHub (`github:e-dream-ai/shared#build/main`), and the lockfile pins the exact build commit.

- Import it by deep path to a module: `@infinidream/shared/api/auth/useLogout`. There are no barrel or `index.ts` files.
- **Changing shared code:** change it in the `shared` repo. A merge to its `main` updates `build/main`. Then the `bump apps` workflow in `shared` opens a pull request from `bump/shared` into `stage` here, which merges itself when the checks pass. Do not add commits to that branch, the workflow overwrites it. If it fails, make a pull request with both the update (`pnpm up @infinidream/shared`) and the changes this app needs. To try an unmerged branch, use `#build/<branch>`; CI does not let that be merged. The `Build of shared` job allows only `#build/main`, plus `#build/hotfix/*` in a pull request into `main` that does not come from `stage`, and it checks that the commit the lockfile pins is on that build branch. After a hotfix, merge `main` back into `stage` and run `pnpm add "github:e-dream-ai/shared#build/main"` there before the next release.
- **Working on both at once:** run `SHARED_LOCAL=1 pnpm dev` with `shared` cloned next to this repo and its dependencies installed. Vite reads `../shared/src` and dedupes the peers of `shared` (the `localShared` plugin in `vite.config.ts`, which is active only in the dev server). Builds never use it, and type checks still see the installed package.
- **Peers of `shared`** (React, React DOM, React Query and so on) have exact versions, the same in `shared` and both apps. Upgrade them in `shared` first. `pnpm peers check` in CI fails on a mismatch; Dependabot ignores them here.
- **Image encoding worker:** `src/shared-config.ts` imports the package's worker with Vite's `?worker` suffix (`@infinidream/shared/utils/image-encode/image-encode.worker?worker`) and passes `createImageEncodeWorker` to `configureShared()`. The package never creates the worker itself, so Vite pre-bundles it like any other dependency. Without the factory, images upload without being resized to WebP. `vite.config.ts` sets `worker.format` to `es` (the worker loads its encoder with a dynamic import) and keeps `@jsquash/webp` out of pre-bundling, as jSquash asks.
- The package reads no `VITE_` variables. `src/shared-config.ts` passes them: `configureSharedFromEnv()` (API and socket URLs, version, environment, image encoding worker) and `TELEMETRY_KEYS` for `startTelemetry()`.
- `props.theme` in the app's own styled components is typed by `src/styled-theme.d.ts`, which imports `@infinidream/shared/types/styled-theme`.
- **Bootstrap:** the app starts the package in its entry file and mounts it with one component.
  - In `main.tsx`: `configureSharedFromEnv()` first, then `initI18n(appStrings)` (`i18n/init-i18n`) and `startTelemetry(TELEMETRY_KEYS)` (`telemetry/telemetry`), which starts Bugsnag, Google Analytics and Tag Manager and returns the error boundary. Then render `StyledProvider` (`styles/styled-provider`: theme, global style, prop filtering), `OfflineHandler` and `ToastRoot` (`components/toast-root/toast-root`).
  - `SharedProviders` (`context/shared-providers`) owns the order of the query client, auth, modal root, permissions, socket, desktop presence and job progress providers. The app passes only what is app-specific: `onLogin` (normally `identifyUser` from the telemetry module), `onLogoutSuccess`, `onUnauthorized`, `listQueryKeys` (its feed keys to refresh when a job settles) and `mainAppOrigin`. The binding is `src/providers/shared.provider.tsx`.
- **Translations:** strings are bundled, not fetched. The package owns the strings its own code reads (its `src/i18n/en.json`): `components.cost_estimate`, `credit_limit_notice`, `credits_meter`, `dream_progress`, `enhance_run_summary`, `file_uploader`, `remote_control`, and `modal.confirm` / `modal.logout`. The main app's strings are in `src/i18n/en.json`. `initI18n` merges the two; the package's keys win. A string read by package code goes in the package.
- **Links to main-app pages:** code in the package and in studio links to dream, playlist, profile and home pages with `MainAppLink` (`components/main-app-link/main-app-link`), not react-router's `Link`. It renders a router link in the main app and an absolute `<a>` when `mainAppOrigin` is set. Use `Link` only for routes of the app the code runs in.
- **Playback presence:** "is a client connected to play on" comes from `usePlaybackPresence()` and `useDesktopPresence()` in the package. They do not depend on the web or desktop player, which live in the main app.
- Use `JSON_HEADERS` from `constants/auth.constants` for JSON requests, and `useApiQuery(queryKey, url, options?)` for GET queries that need the logged-in check.

### Conventions after the React 19 / React Query 5 / styled-components 6 / Video.js 10 / Zod 4 upgrade

- **React Query:** hooks take one options object. On query and mutation results, `isPending` is the old `isLoading` (true while there is no data, including disabled queries); v5's `isLoading` only means "first fetch in flight". Use `placeholderData: keepPreviousData` instead of `keepPreviousData: true`.
- **Query keys:** build them with the factories in `@infinidream/shared/api/*/*.keys` (`dreamKeys`, `playlistKeys`, `userKeys`, `recentItemKeys`, `editorProjectKeys`, `providerKeyKeys`). Shared key constants live in those files, not in hook files. Keep each key's first element unchanged: job progress invalidates by it.
- **No per-query callbacks:** React Query 5 ignores `onSuccess`/`onError`/`onSettled` on queries without a type error when the options come from `.map()`. React to data in an effect instead (see `useJobTracking` in the package).
- **Job tracking:** editors follow dreams to completion with `useJobTracking` (`@infinidream/shared/hooks/useJobTracking`). They pass the pending uuids, a `getStatus` reader and an `onUpdate` writer for their own store; the hook owns the socket listener, rooms, reconcile polling, status mapping and ordering, the failure toast, and invalidating the dream and user queries when a job settles. Do not add another `JOB_PROGRESS_EVENT` listener. The app-wide `JobProgressProvider` (`components/dream-progress/job-progress-provider`) feeds `useDreamProgress`; the app passes only its own list keys.
- **Infinite queries:** use `usePagedInfiniteQuery` and `nextPageByCount` from `api/shared/pagination`.
- **Current dream and playlist:** read them with `useCurrentDream()` and `useCurrentPlaylist()`, not from `useAuth()`. The auth context only holds the user, login and logout. The query cache is the only copy of the current dream: `useCurrentDream` fetches once per login and the web-client context refreshes it on "playing" events, so do not add refetch effects or a store for it.
- **Playback session:** pages read what is playing through `usePlaybackSession()` (`src/hooks/usePlaybackSession.ts`): current dream, which client owns the modes (web player in this tab, otherwise desktop), metrics, `isAnyClientActive` and `send(event)`. Do not recompute these from the web and desktop contexts.
- **Playlist mutations:** the item and keyframe mutations own their cache effects through `invalidatePlaylistContents` (`api/playlist/playlist.cache`). Callers must not invalidate detail, items or keyframes themselves. Upload-then-add goes through `usePlaylistVideoUpload` (`src/components/pages/create`).
- **styled-components:** pseudo-selectors need `&` (`&:hover`, not `:hover`). Every app must render the package's `StyledProvider` (`styles/styled-provider`): it supplies the theme, v5-style prop filtering and vendor prefixes that the shared components rely on. Modals also need the package's `ModalRootProvider` (`components/modal/modal-root-provider`); only the package imports `styled-react-modal`.
- **Refs:** pass `ref` as a normal prop; type DOM wrappers with `React.ComponentProps<"input">` and the like, which already include `ref`. Do not add new `forwardRef` components.
- **401 handling:** `useHttpInterceptors` logs the user out on any 401, `useApiQuery` reads included, except requests sent with `skipUnauthorizedHandler: true`. Only the first session check on load uses that flag, because the backend answers it with 401 for logged-out visitors. That logout sets `isSessionExpired` in the auth context until the next login; route guards use it to send the user to sign-in instead of the landing page.
- **Video player:** it lives in the main app only; nothing in `@infinidream/shared` or studio imports it. Video.js 10 (`@videojs/react`) is imported only by `src/components/shared/video-js`. Three modules, each with one job:
  - `VideoJSProvider` (`src/context/video-js.context.tsx`) is the pool of `<video>` layers. It is the only code that touches the elements: crossfade, preload, pause, seek, rate, FPS and the credit overlay all go through `useVideoJs()`. Time and FPS come from `useVideoJsMetrics()`, a separate context, so reading the pool does not re-render on every tick. Overlays take text lines, never HTML.
  - `PlayQueue` (`src/utils/play-queue.ts`) is a plain class with no React or DOM: history, position, repeat/shuffle picks, dislikes and navigation.
  - `WebClientProvider` (`src/context/web-client.context.tsx`) binds the two to the socket and to React. Start and stop only through `startWebPlayer()` / `stopWebPlayer()`; there is one start sequence, triggered when the pool becomes ready. `DesktopClientProvider` (`src/context/desktop-client.context.tsx`) mirrors a desktop client's playback state; whether one is connected comes from the package's `useDesktopPresence()`.
  - The component renders one `VideoPlayer` whose control bar follows the active layer through `useMediaAttach`, which Video.js marks internal, so recheck it when upgrading. The control bar is built from Video.js UI components, not a packaged skin, because skins bind keyboard shortcuts that clash with the remote-control keys.
- **Forms:** let `zodResolver` infer the form types; do not pass generics to `useForm`. Where a type is needed elsewhere, `XFormValues` is `z.input` (what React Hook Form holds) and `XFormOutput` is `z.output` (what the submit handler receives). They differ for number fields typed as text and for fields with `.default()`. Reuse the helpers in `@infinidream/shared/schemas/form-fields` (`requiredString`, `nameField`, `numericInput`, `selectOption`, `requiredSelectOption`, `videoUploadFields`). In Zod 4 pass the message as the second argument or as `error`; `required_error` and `invalid_type_error` are silently ignored. A required select reports a missing value on the field itself (`errors.playlist?.message`).
- **Edit forms:** the dream and playlist edit forms live in `src/forms/*-edit-form.ts`. Each exports `resolver`, `toValues` (entity to form values) and `toRequest` (form output to request); the schema is private to the module. Shared owner and visibility rules are in `src/forms/entity-ownership.ts`. Add a field in that one module.
- **Toasts:** `react-toastify` v11 injects its own stylesheet; do not import its CSS. `closeOnClick` and `draggable` are set on the container because v11 no longer defaults them.

### API Layer (`src/api/` and `@infinidream/shared/api/`)

Each domain (dream, auth, user, playlist, etc.) has:

- `query/` — React Query `useQuery` hooks for reads
- `mutation/` — React Query `useMutation` hooks for writes

All use the shared Axios client (`@infinidream/shared/client/axios.client`) with cookie-based auth (`withCredentials: true`). HTTP interceptors handle 401 → logout.

### Provider Composition (`src/providers/providers.tsx`)

Uses a `withProviders()` HOC to compose the providers in order: the shared bootstrap first (`shared.provider.tsx`), then the app-only ones (highlight, app modals, desktop client, video pool, web client). New app-only providers go in this array; shared ones go into `SharedProviders` in the package.

### Component Pattern

```
src/components/pages/[page-name]/
├── [page-name].tsx            # Component + logic
├── [page-name].styled.tsx     # Styled-components
├── index.ts                   # Re-export
├── components/                # Page-specific sub-components
└── hooks/                     # Page-specific hooks

src/components/shared/[component-name]/
├── [component-name].tsx
├── [component-name].styled.tsx
└── index.ts
```

### Routing (`src/routes/`)

- `createBrowserRouter` with `ProtectedRoute` (auth-gated) and `PublicRoute` (login/signup) wrappers
- Role-based access: `ADMIN_GROUP`, `CREATOR_GROUP`, `USER_GROUP`
- Route constants in `@infinidream/shared/constants/routes.constants`

### Real-time (`@infinidream/shared/context/socket.context`)

Socket.io client on namespace `/remote-control`. Cookie-based auth, 2 reconnect attempts. Ref-based listener management to avoid re-renders.

### Forms

React Hook Form + Zod 4 schemas (`src/schemas/`, `src/forms/` for the edit forms) through `zodResolver`. Schemas are co-located by feature name.

## Code Style

- **Prettier**: 2-space indent, semicolons, double quotes
- **ESLint**: flat config in `eslint.config.js` with the ESLint and typescript-eslint recommended rules, react-hooks and react-refresh. In `src` two type-aware rules also run: `no-floating-promises` (await a promise, or mark it with `void` when it is not awaited on purpose) and `no-misused-promises`
- **TypeScript**: `verbatimModuleSyntax` (a type-only import must use `import type`) and `noUncheckedIndexedAccess` (`list[i]` and `record[key]` are `T | undefined`; narrow them, do not use `!`)
- **Unused vars**: error (args prefixed with `_` are exempt)
- **Path alias**: `@/*` maps to the `src/` folder of the app the file is in

## Environment Variables

All browser-accessible env vars use the `VITE_` prefix. Locally they come from `.env` at the repo root; on the hosting they are set per project.

| Variable                 | Purpose                                                                |
| ------------------------ | ---------------------------------------------------------------------- |
| `VITE_BACKEND_URL`       | API base URL (e.g., `http://localhost:8080/api/v1`)                    |
| `VITE_SOCKET_URL`        | WebSocket URL (e.g., `ws://localhost:8080`)                            |
| `VITE_STUDIO_URL`        | Origin of the studio app (e.g., `https://studio-stage.infinidream.ai`) |
| `VITE_FRONTEND_URL`      | Origin of the main app                                                 |
| `VITE_GA_MEASUREMENT_ID` | Google Analytics                                                       |
| `VITE_GTM_ID`            | Google Tag Manager                                                     |
| `VITE_BUGSNAG_API_KEY`   | Bugsnag error tracking                                                 |

- A build fails when `VITE_STUDIO_URL` is missing or not an http(s) URL. The dev and preview servers fall back to `http://localhost:5174`.
- The local backend only accepts requests from origins it knows. To use studio locally, set `STUDIO_URL=http://localhost:5174` in the backend's env.

Build modes: `development`, `stage`, `prod` (not "production"). The build scripts set `NODE_ENV=production` for `vite build`, so a `NODE_ENV` in `.env` or in the hosting's env vars cannot ship React's development build.

## Deployment

Cloudflare Pages builds this repo with `pnpm build` and serves `dist`. `main` is alpha/prod and `stage` is staging. Build settings and variables live in the Cloudflare dashboard. Studio deploys from its own repo.

`public/_headers` sets the response headers Pages sends: the app may not be shown inside a frame (`frame-ancestors`), plus `nosniff`, a referrer policy and a permissions policy that turns off camera, microphone and location. The content security policy in it is report-only: the browser logs what it would block in the console and blocks nothing. When the app starts loading scripts, styles, fonts or frames from a new origin, add the origin there.

The service worker is in self-destroying mode (`selfDestroying` in `vite.config.ts`): the one the build ships only unregisters the service workers that older versions installed. `vite-plugin-pwa` still builds `manifest.json`, which the install prompt needs. `pnpm dev` serves no service worker and no manifest.

Git info is injected at build time by `vite.config.ts` → `VITE_COMMIT_REF`, `VITE_BRANCH`, `VITE_BUILD_DATE`.

## Full Stack Local Development

Requires three services running:

1. `presign-service` (Go) — `go run main.go`
2. `backend` (Node) — `pnpm dev`
3. `frontend` (this repo) — `pnpm dev` on :5173. For studio, also run `pnpm dev` in the `studio` repo (:5174)
