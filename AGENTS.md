# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

Run these from the repo root. Each app also has its own `dev`, `build`, `build:stage`, `serve`, `test` and `type-check` scripts, which is what the hosting runs from the app's folder.

```bash
pnpm install                # Install dependencies for every workspace
pnpm run dev                # Main app dev server on http://localhost:5173
pnpm run dev:studio         # Studio dev server on http://localhost:5174
pnpm run dev:all            # Both dev servers
pnpm run build              # Production build of both apps (tsc + vite build --mode prod)
pnpm run build:stage        # Staging build of both apps (tsc + vite build --mode stage)
pnpm run serve              # Preview the main app build on :4173
pnpm run serve:studio       # Preview the studio build on :4174
pnpm run test               # Run all tests (vitest projects, single run)
pnpm run test:watch         # Run tests in watch mode
pnpm run type-check         # TypeScript check in every workspace
pnpm run lint               # ESLint (js/ts/tsx)
pnpm run lint:fix           # ESLint with auto-fix
pnpm run prettier:check     # Check formatting
pnpm run prettier            # Fix formatting
```

## Repository layout

A pnpm workspace with two apps and one shared package:

| Folder            | Package               | What it is                                                                      |
| ----------------- | --------------------- | ------------------------------------------------------------------------------- |
| `apps/web`        | `@infinidream/web`    | The main app: feed, playlists, dreams, remote control, profile, sign-in         |
| `apps/studio`     | `@infinidream/studio` | Studio: the projects page and the four editors (flow, action, enhance, deforum) |
| `packages/shared` | `@infinidream/shared` | Code both apps use                                                              |

- The two apps build and deploy separately and run on different hosts. They never import each other, and an ESLint rule blocks it. Anything both need goes into the package.
- Studio lives at the root of its own host: `/` is the projects page, `/:editorId` a new project and `/:editorId/:projectUuid` an open one. `STUDIO_ROUTES`, `buildStudioEditorPath` and `buildStudioProjectPath` in the package's `constants/routes.constants` are paths on the studio host.
- **Main app to studio:** build the URL with `studioUrl(path)` (`apps/web/src/constants/studio.constants.ts`), which prefixes `VITE_STUDIO_URL`. Old `/studio/...` URLs on the main host redirect to the same path on the studio host, through the `_redirects` file the main app's build generates and through a router fallback (`apps/web/src/routes/studio-redirect.tsx`).
- **Studio to main app:** use `MainAppLink`; studio passes `VITE_FRONTEND_URL` to `SharedProviders` as `mainAppOrigin`.
- **Sign-in:** only the main app has sign-in pages. `StudioGuard` (`apps/studio/src/routes/studio-guard.tsx`) sends a logged-out visitor to the main app's `/signin?returnTo=<studio URL>` and a non-creator to the main app's home. The main app stores a `returnTo` it accepts (it must be on the studio origin) and `PublicRoute` sends the user back after login (`apps/web/src/utils/return-to.util.ts`). If studio is still logged out right after coming back, it shows a sign-in prompt and does not redirect again.
- **Dependencies:** each workspace lists what it imports. A version used by more than one workspace is defined once under `catalog:` in `pnpm-workspace.yaml` and referenced as `"catalog:"`.
- **Shared build config:** `tsconfig.base.json` and `vite.base.ts` at the root. `vite.base.ts` is the one place that knows each app's ports and URL variable. `appConfig(app)` returns the Vite config both apps share (env folder at the repo root so one `.env` serves both, dev and preview ports, plugins, git build info), and each app's `vite.config.ts` merges its own parts on top with `mergeConfig`. `appOrigin(app, env)` returns the other app's origin and fails a build when its variable is missing. Each app's `type-check` also checks its Vite config.

## Quality Gates (CI)

These checks run on every push. All must pass before merging:

1. **ESLint** — `pnpm run lint`
2. **Type check** — `pnpm run type-check`
3. **Prettier** — `pnpm run prettier:check`
4. **Tests** — `pnpm run test`
5. **Build** — `pnpm run build` (both apps; needs `VITE_STUDIO_URL` and `VITE_FRONTEND_URL`)
6. **Smoke test** — `pnpm run serve` and `pnpm run serve:studio` + curl both home pages (:4173, :4174)

Run locally before pushing:

```bash
pnpm run type-check && pnpm run prettier:check && pnpm run lint && pnpm run build
```

## Pre-commit Hook

Husky + lint-staged runs on commit:

- `*.{js,jsx,ts,tsx}` → `eslint --cache --fix`
- `*.{js,jsx,ts,tsx,css,md,json}` → `prettier --write`

## Architecture

**React 19 SPA** with Vite, TypeScript (strict), React Router v7, TanStack Query v5 and styled-components v6.

### State Management (three layers)

| Layer               | Tool                                     | Purpose                                                                    |
| ------------------- | ---------------------------------------- | -------------------------------------------------------------------------- |
| Server state        | React Query v5 (`@tanstack/react-query`) | API data fetching, caching, mutations                                      |
| Global client state | React Context (8 contexts)               | Auth, socket, modals, permissions, video-js, desktop/web client, highlight |
| Local client state  | Zustand (studio app only)                | Studio, flow, enhance and deforum editor sessions                          |

### Shared package (`packages/shared`)

`@infinidream/shared` is a pnpm workspace package that holds the code studio and the main app both use. It lives under `packages/shared/src/` in these folders: `api`, `client`, `components`, `constants`, `context`, `hooks`, `i18n`, `icons`, `schemas`, `styles`, `telemetry`, `types`, `utils`.

- Import it by deep path to a file: `@infinidream/shared/api/auth/useLogout`. There are no barrel or `index.ts` files, and directory imports do not resolve.
- It is source-only. Vite and vitest compile it, and there is no build step. Resolution goes through the `exports` field in `packages/shared/package.json`, not through a tsconfig path.
- Code in `packages/` must never import app code. Inside the package use relative imports. `pnpm type-check` also compiles the package on its own (`packages/shared/tsconfig.json`), and an ESLint rule blocks `@/` and paths that leave the package.
- Type-only imports in the package must use `import type` (ESLint enforces it).
- A package that the shared code imports must be listed in `packages/shared/package.json`. If an app lists it too, both must use the `catalog:` version.
- **Bootstrap:** an app starts the package in its entry file and mounts it with one component.
  - In `main.tsx`: `initI18n(appStrings)` (`i18n/init-i18n`) and `startTelemetry()` (`telemetry/telemetry`), which starts Bugsnag, Google Analytics and Tag Manager and returns the error boundary. Then render `StyledProvider` (`styles/styled-provider`: theme, global style, prop filtering), `OfflineHandler` and `ToastRoot` (`components/toast-root/toast-root`).
  - `SharedProviders` (`context/shared-providers`) owns the order of the query client, auth, modal root, permissions, socket, desktop presence and job progress providers. The app passes only what is app-specific: `onLogin` (normally `identifyUser` from the telemetry module), `onLogoutSuccess`, `onUnauthorized`, `listQueryKeys` (its feed keys to refresh when a job settles) and `mainAppOrigin`. The main app's binding is `apps/web/src/providers/shared.provider.tsx`; studio's is `apps/studio/src/app.tsx`.
- **Translations:** strings are bundled, not fetched. The package owns the strings its own code reads, in `packages/shared/src/i18n/en.json`: `components.cost_estimate`, `credit_limit_notice`, `credits_meter`, `dream_progress`, `enhance_run_summary`, `file_uploader`, `remote_control`, and `modal.confirm` / `modal.logout`. The main app's strings are in `apps/web/src/i18n/en.json`. `initI18n` merges the two; the package's keys win. A string read by package or studio code goes in the package file.
- **Links to main-app pages:** code in the package and in studio links to dream, playlist, profile and home pages with `MainAppLink` (`components/main-app-link/main-app-link`), not react-router's `Link`. It renders a router link in the main app and an absolute `<a>` when `mainAppOrigin` is set. Use `Link` only for routes of the app the code runs in.
- **Playback presence:** "is a client connected to play on" comes from `usePlaybackPresence()` and `useDesktopPresence()` in the package. They do not depend on the web or desktop player, which live in the main app.
- Use `JSON_HEADERS` from `constants/auth.constants` for JSON requests, and `useApiQuery(queryKey, url, options?)` for GET queries that need the logged-in check.

### Conventions after the React 19 / React Query 5 / styled-components 6 / Video.js 10 / Zod 4 upgrade

- **React Query:** hooks take one options object. On query and mutation results, `isPending` is the old `isLoading` (true while there is no data, including disabled queries); v5's `isLoading` only means "first fetch in flight". Use `placeholderData: keepPreviousData` instead of `keepPreviousData: true`.
- **Query keys:** build them with the factories in `packages/shared/src/api/*/*.keys.ts` (`dreamKeys`, `playlistKeys`, `userKeys`, `recentItemKeys`, `editorProjectKeys`, `providerKeyKeys`). Shared key constants live in those files, not in hook files. Keep each key's first element unchanged: job progress invalidates by it.
- **No per-query callbacks:** React Query 5 ignores `onSuccess`/`onError`/`onSettled` on queries without a type error when the options come from `.map()`. React to data in an effect instead (see `useJobTracking` in the package).
- **Job tracking:** editors follow dreams to completion with `useJobTracking` (`packages/shared/src/hooks/useJobTracking.ts`). They pass the pending uuids, a `getStatus` reader and an `onUpdate` writer for their own store; the hook owns the socket listener, rooms, reconcile polling, status mapping and ordering, the failure toast, and invalidating the dream and user queries when a job settles. Do not add another `JOB_PROGRESS_EVENT` listener. The app-wide `JobProgressProvider` (`components/dream-progress/job-progress-provider`) feeds `useDreamProgress`; each app passes only its own list keys.
- **Infinite queries:** use `usePagedInfiniteQuery` and `nextPageByCount` from `api/shared/pagination`.
- **Current dream and playlist:** read them with `useCurrentDream()` and `useCurrentPlaylist()`, not from `useAuth()`. The auth context only holds the user, login and logout. The query cache is the only copy of the current dream: `useCurrentDream` fetches once per login and the web-client context refreshes it on "playing" events, so do not add refetch effects or a store for it.
- **Playback session:** pages read what is playing through `usePlaybackSession()` (`apps/web/src/hooks/usePlaybackSession.ts`): current dream, which client owns the modes (web player in this tab, otherwise desktop), metrics, `isAnyClientActive` and `send(event)`. Do not recompute these from the web and desktop contexts.
- **Playlist mutations:** the item and keyframe mutations own their cache effects through `invalidatePlaylistContents` (`api/playlist/playlist.cache`). Callers must not invalidate detail, items or keyframes themselves. Upload-then-add goes through `usePlaylistVideoUpload` (`apps/web/src/components/pages/create`).
- **styled-components:** pseudo-selectors need `&` (`&:hover`, not `:hover`). Every app must render the package's `StyledProvider` (`styles/styled-provider`): it supplies the theme, v5-style prop filtering and vendor prefixes that the shared components rely on. Modals also need the package's `ModalRootProvider` (`components/modal/modal-root-provider`); only the package imports `styled-react-modal`.
- **Refs:** pass `ref` as a normal prop; type DOM wrappers with `React.ComponentProps<"input">` and the like, which already include `ref`. Do not add new `forwardRef` components.
- **401 handling:** `useHttpInterceptors` logs the user out on any 401, `useApiQuery` reads included, except requests sent with `skipUnauthorizedHandler: true`. Only the first session check on load uses that flag, because the backend answers it with 401 for logged-out visitors. That logout sets `isSessionExpired` in the auth context until the next login; route guards use it to send the user to sign-in instead of the landing page.
- **Video player:** it lives in the main app only; nothing in `packages/` or studio imports it. Video.js 10 (`@videojs/react`) is imported only by `apps/web/src/components/shared/video-js`. Three modules, each with one job:
  - `VideoJSProvider` (`apps/web/src/context/video-js.context.tsx`) is the pool of `<video>` layers. It is the only code that touches the elements: crossfade, preload, pause, seek, rate, FPS and the credit overlay all go through `useVideoJs()`. Time and FPS come from `useVideoJsMetrics()`, a separate context, so reading the pool does not re-render on every tick. Overlays take text lines, never HTML.
  - `PlayQueue` (`apps/web/src/utils/play-queue.ts`) is a plain class with no React or DOM: history, position, repeat/shuffle picks, dislikes and navigation.
  - `WebClientProvider` (`apps/web/src/context/web-client.context.tsx`) binds the two to the socket and to React. Start and stop only through `startWebPlayer()` / `stopWebPlayer()`; there is one start sequence, triggered when the pool becomes ready. `DesktopClientProvider` (`apps/web/src/context/desktop-client.context.tsx`) mirrors a desktop client's playback state; whether one is connected comes from the package's `useDesktopPresence()`.
  - The component renders one `VideoPlayer` whose control bar follows the active layer through `useMediaAttach`, which Video.js marks internal, so recheck it when upgrading. The control bar is built from Video.js UI components, not a packaged skin, because skins bind keyboard shortcuts that clash with the remote-control keys.
- **Forms:** let `zodResolver` infer the form types; do not pass generics to `useForm`. Where a type is needed elsewhere, `XFormValues` is `z.input` (what React Hook Form holds) and `XFormOutput` is `z.output` (what the submit handler receives). They differ for number fields typed as text and for fields with `.default()`. Reuse the helpers in `packages/shared/src/schemas/form-fields.ts` (`requiredString`, `nameField`, `numericInput`, `selectOption`, `requiredSelectOption`, `videoUploadFields`). In Zod 4 pass the message as the second argument or as `error`; `required_error` and `invalid_type_error` are silently ignored. A required select reports a missing value on the field itself (`errors.playlist?.message`).
- **Edit forms:** the dream and playlist edit forms live in `apps/web/src/forms/*-edit-form.ts`. Each exports `resolver`, `toValues` (entity to form values) and `toRequest` (form output to request); the schema is private to the module. Shared owner and visibility rules are in `apps/web/src/forms/entity-ownership.ts`. Add a field in that one module.
- **Toasts:** `react-toastify` v11 injects its own stylesheet; do not import its CSS. `closeOnClick` and `draggable` are set on the container because v11 no longer defaults them.

### API Layer (`apps/web/src/api/` and `packages/shared/src/api/`)

Each domain (dream, auth, user, playlist, etc.) has:

- `query/` — React Query `useQuery` hooks for reads
- `mutation/` — React Query `useMutation` hooks for writes

All use the shared Axios client (`packages/shared/src/client/axios.client.ts`) with cookie-based auth (`withCredentials: true`). HTTP interceptors handle 401 → logout.

### Provider Composition (`apps/web/src/providers/providers.tsx`)

Uses a `withProviders()` HOC to compose the providers in order: the shared bootstrap first (`shared.provider.tsx`), then the app-only ones (highlight, app modals, desktop client, video pool, web client). New app-only providers go in this array; shared ones go into `SharedProviders` in the package.

### Component Pattern

```
apps/web/src/components/pages/[page-name]/
├── [page-name].tsx            # Component + logic
├── [page-name].styled.tsx     # Styled-components
├── index.ts                   # Re-export
├── components/                # Page-specific sub-components
└── hooks/                     # Page-specific hooks

apps/web/src/components/shared/[component-name]/
├── [component-name].tsx
├── [component-name].styled.tsx
└── index.ts
```

### Routing (`apps/web/src/routes/`)

- `createBrowserRouter` with `ProtectedRoute` (auth-gated) and `PublicRoute` (login/signup) wrappers
- Role-based access: `ADMIN_GROUP`, `CREATOR_GROUP`, `USER_GROUP`
- Route constants in `packages/shared/src/constants/routes.constants.ts`

### Real-time (`packages/shared/src/context/socket.context.tsx`)

Socket.io client on namespace `/remote-control`. Cookie-based auth, 2 reconnect attempts. Ref-based listener management to avoid re-renders.

### Forms

React Hook Form + Zod 4 schemas (`apps/web/src/schemas/`, `apps/web/src/forms/` for the edit forms) through `zodResolver`. Schemas are co-located by feature name.

## Code Style

- **Prettier**: 2-space indent, semicolons, double quotes
- **ESLint**: react, react-hooks, import, jsx-a11y, @typescript-eslint, prettier integration
- **Unused vars**: error (args prefixed with `_` are exempt)
- **Path alias**: `@/*` maps to the `src/` folder of the app the file is in, and `@infinidream/shared/*` maps to `packages/shared/src/*`

## Environment Variables

All browser-accessible env vars use the `VITE_` prefix. Locally both apps read the one `.env` at the repo root. On the hosting each app has its own set.

| Variable                 | Used by | Purpose                                                                     |
| ------------------------ | ------- | --------------------------------------------------------------------------- |
| `VITE_BACKEND_URL`       | both    | API base URL (e.g., `http://localhost:8080/api/v1`)                         |
| `VITE_SOCKET_URL`        | both    | WebSocket URL (e.g., `ws://localhost:8080`)                                 |
| `VITE_STUDIO_URL`        | web     | Origin of the studio app (e.g., `https://studio.stage.infinidream.ai`)      |
| `VITE_FRONTEND_URL`      | both    | Origin of the main app. Studio needs it for sign-in and links to main pages |
| `VITE_GA_MEASUREMENT_ID` | both    | Google Analytics                                                            |
| `VITE_GTM_ID`            | both    | Google Tag Manager                                                          |
| `VITE_BUGSNAG_API_KEY`   | both    | Bugsnag error tracking                                                      |

- A build fails when the other app's URL is missing or not an http(s) URL: `VITE_STUDIO_URL` for the main app, `VITE_FRONTEND_URL` for studio. The dev and preview servers fall back to `http://localhost:5174` and `http://localhost:5173`.
- The local backend only accepts requests from its `FRONTEND_URL`, so studio on `localhost:5174` needs the backend to allow that origin as well.

Build modes: `development`, `stage`, `prod` (not "production"). The build scripts set `NODE_ENV=production` for `vite build`, so a `NODE_ENV` in `.env` or in the hosting's env vars cannot ship React's development build.

## Deployment

Cloudflare Pages, one project per app, each with its app folder (`apps/web`, `apps/studio`) as the root directory, `pnpm build` or `pnpm build:stage` as the build command and `dist` as the output. `main` is alpha/prod and `stage` is staging. Build settings live in the Cloudflare dashboard.

Git info is injected at build time by `vite.base.ts` → `VITE_COMMIT_REF`, `VITE_BRANCH`, `VITE_BUILD_DATE`.

## Full Stack Local Development

Requires three services running:

1. `presign-service` (Go) — `go run main.go`
2. `backend` (Node) — `pnpm dev`
3. `frontend` (this repo) — `pnpm dev` (main app), `pnpm dev:studio` (studio) or `pnpm dev:all`
