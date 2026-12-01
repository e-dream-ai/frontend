# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

```bash
pnpm install                # Install dependencies
pnpm run dev                # Dev server on http://localhost:5173
pnpm run build              # Production build (tsc + vite build --mode prod)
pnpm run build:stage        # Staging build (tsc + vite build --mode stage)
pnpm run serve              # Preview production build on :4173
pnpm run test               # Run tests (vitest, single run)
pnpm run test:watch         # Run tests in watch mode
pnpm run type-check         # TypeScript check (tsc --noEmit)
pnpm run lint               # ESLint (js/ts only)
pnpm run lint:fix           # ESLint with auto-fix
pnpm run prettier:check     # Check formatting
pnpm run prettier            # Fix formatting
```

## Quality Gates (CI)

These checks run on every push. All must pass before merging:

1. **ESLint** — `pnpm run lint`
2. **Type check** — `pnpm run type-check`
3. **Prettier** — `pnpm run prettier:check`
4. **Build** — `pnpm run build`
5. **Smoke test** — `pnpm run serve` + curl homepage on :4173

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
| Local client state  | Zustand                                  | Studio, flow and deforum editor sessions                                   |

### Shared package (`packages/shared`)

`@infinidream/shared` is a pnpm workspace package that holds the code studio and the main app both use. It lives under `packages/shared/src/` in these folders: `api`, `client`, `components`, `constants`, `context`, `hooks`, `icons`, `schemas`, `styles`, `types`, `utils`.

- Import it by deep path to a file: `@infinidream/shared/api/auth/useLogout`. There are no barrel or `index.ts` files, and directory imports do not resolve.
- It is source-only. Vite and vitest compile it, and there is no build step. Resolution goes through the `exports` field in `packages/shared/package.json`, not through a tsconfig path.
- Code in `packages/` must never import app code. Inside the package use relative imports. `pnpm type-check` also compiles the package on its own (`packages/shared/tsconfig.json`), and an ESLint rule blocks `@/` and paths that leave the package.
- Type-only imports in the package must use `import type` (ESLint enforces it).
- A package that the shared code imports must be listed in `packages/shared/package.json` with the same version range as the root `package.json`.
- **Bootstrap:** an app mounts the package with one component, `SharedProviders` (`context/shared-providers`). It owns the order of the query client, auth, modal root, permissions, socket, desktop presence and job progress providers. The app passes only what is app-specific: `onLogin`, `onLogoutSuccess`, `onUnauthorized`, `listQueryKeys` (its feed keys to refresh when a job settles) and `mainAppOrigin`. The main app's binding is `src/providers/shared.provider.tsx`. Outside `SharedProviders` an app still has to render `StyledProvider`, a `react-toastify` `ToastContainer`, and serve the translation file (`public/locales/en/translation.json`): the package reads `components.cost_estimate`, `credit_limit_notice`, `credits_meter`, `dream_progress`, `enhance_run_summary`, `file_uploader`, `remote_control`, and `modal.confirm` / `modal.logout` from it.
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
- **Playback session:** pages read what is playing through `usePlaybackSession()` (`src/hooks/usePlaybackSession.ts`): current dream, which client owns the modes (web player in this tab, otherwise desktop), metrics, `isAnyClientActive` and `send(event)`. Do not recompute these from the web and desktop contexts.
- **Playlist mutations:** the item and keyframe mutations own their cache effects through `invalidatePlaylistContents` (`api/playlist/playlist.cache`). Callers must not invalidate detail, items or keyframes themselves. Upload-then-add goes through `usePlaylistVideoUpload` (`src/components/pages/create`).
- **styled-components:** pseudo-selectors need `&` (`&:hover`, not `:hover`). Every app must render the package's `StyledProvider` (`styles/styled-provider`): it supplies the theme, v5-style prop filtering and vendor prefixes that the shared components rely on. Modals also need the package's `ModalRootProvider` (`components/modal/modal-root-provider`); only the package imports `styled-react-modal`.
- **Refs:** pass `ref` as a normal prop; type DOM wrappers with `React.ComponentProps<"input">` and the like, which already include `ref`. Do not add new `forwardRef` components.
- **401 handling:** `useHttpInterceptors` logs the user out on any 401, `useApiQuery` reads included, except requests sent with `skipUnauthorizedHandler: true`. Only the first session check on load uses that flag, because the backend answers it with 401 for logged-out visitors. That logout sets `isSessionExpired` in the auth context until the next login; route guards use it to send the user to sign-in instead of the landing page.
- **Video player:** it lives in the main app only; nothing in `packages/` or studio imports it. Video.js 10 (`@videojs/react`) is imported only by `src/components/shared/video-js`. Three modules, each with one job:
  - `VideoJSProvider` (`src/context/video-js.context.tsx`) is the pool of `<video>` layers. It is the only code that touches the elements: crossfade, preload, pause, seek, rate, FPS and the credit overlay all go through `useVideoJs()`. Time and FPS come from `useVideoJsMetrics()`, a separate context, so reading the pool does not re-render on every tick. Overlays take text lines, never HTML.
  - `PlayQueue` (`src/utils/play-queue.ts`) is a plain class with no React or DOM: history, position, repeat/shuffle picks, dislikes and navigation.
  - `WebClientProvider` (`src/context/web-client.context.tsx`) binds the two to the socket and to React. Start and stop only through `startWebPlayer()` / `stopWebPlayer()`; there is one start sequence, triggered when the pool becomes ready. `DesktopClientProvider` (`src/context/desktop-client.context.tsx`) mirrors a desktop client's playback state; whether one is connected comes from the package's `useDesktopPresence()`.
  - The component renders one `VideoPlayer` whose control bar follows the active layer through `useMediaAttach`, which Video.js marks internal, so recheck it when upgrading. The control bar is built from Video.js UI components, not a packaged skin, because skins bind keyboard shortcuts that clash with the remote-control keys.
- **Forms:** let `zodResolver` infer the form types; do not pass generics to `useForm`. Where a type is needed elsewhere, `XFormValues` is `z.input` (what React Hook Form holds) and `XFormOutput` is `z.output` (what the submit handler receives). They differ for number fields typed as text and for fields with `.default()`. Reuse the helpers in `packages/shared/src/schemas/form-fields.ts` (`requiredString`, `nameField`, `numericInput`, `selectOption`, `requiredSelectOption`, `videoUploadFields`). In Zod 4 pass the message as the second argument or as `error`; `required_error` and `invalid_type_error` are silently ignored. A required select reports a missing value on the field itself (`errors.playlist?.message`).
- **Edit forms:** the dream and playlist edit forms live in `src/forms/*-edit-form.ts`. Each exports `resolver`, `toValues` (entity to form values) and `toRequest` (form output to request); the schema is private to the module. Shared owner and visibility rules are in `src/forms/entity-ownership.ts`. Add a field in that one module.
- **Toasts:** `react-toastify` v11 injects its own stylesheet; do not import its CSS. `closeOnClick` and `draggable` are set on the container because v11 no longer defaults them.

### API Layer (`src/api/` and `packages/shared/src/api/`)

Each domain (dream, auth, user, playlist, etc.) has:

- `query/` — React Query `useQuery` hooks for reads
- `mutation/` — React Query `useMutation` hooks for writes

All use the shared Axios client (`packages/shared/src/client/axios.client.ts`) with cookie-based auth (`withCredentials: true`). HTTP interceptors handle 401 → logout.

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
- Route constants in `src/constants/routes.constants.ts`

### Real-time (`packages/shared/src/context/socket.context.tsx`)

Socket.io client on namespace `/remote-control`. Cookie-based auth, 2 reconnect attempts. Ref-based listener management to avoid re-renders.

### Forms

React Hook Form + Zod 4 schemas (`src/schemas/`, `src/forms/` for the edit forms) through `zodResolver`. Schemas are co-located by feature name.

## Code Style

- **Prettier**: 2-space indent, semicolons, double quotes
- **ESLint**: react, react-hooks, import, jsx-a11y, @typescript-eslint, prettier integration
- **Unused vars**: error (args prefixed with `_` are exempt)
- **Path alias**: `@/*` maps to `src/*`, and `@infinidream/shared/*` maps to `packages/shared/src/*`

## Environment Variables

All browser-accessible env vars use the `VITE_` prefix:

| Variable                 | Purpose                                             |
| ------------------------ | --------------------------------------------------- |
| `VITE_BACKEND_URL`       | API base URL (e.g., `http://localhost:8080/api/v1`) |
| `VITE_SOCKET_URL`        | WebSocket URL (e.g., `ws://localhost:8080`)         |
| `VITE_WORKER`            | Worker service URL                                  |
| `VITE_GA_MEASUREMENT_ID` | Google Analytics                                    |
| `VITE_GTM_ID`            | Google Tag Manager                                  |
| `VITE_BUGSNAG_API_KEY`   | Bugsnag error tracking                              |

Build modes: `development`, `stage`, `prod` (not "production" — Netlify strips devDependencies in "production" mode).

## Deployment

Netlify with two environments:

- **Staging**: `stage` branch → manual deploy trigger
- **Production**: `main` branch → manual deploy trigger

Git info injected at build time via `generate-git-info.js` → `VITE_COMMIT_REF`, `VITE_BRANCH`, `VITE_BUILD_DATE`.

## Full Stack Local Development

Requires three services running:

1. `presign-service` (Go) — `go run main.go`
2. `backend` (Node) — `pnpm dev`
3. `frontend` (this repo) — `pnpm dev`
