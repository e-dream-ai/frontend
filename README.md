# infinidream frontend

The main infinidream web app: feed, playlists, dreams, the web player and remote control, profile and sign-in.

Studio (the projects page and the editors) is a separate app in [e-dream-ai/studio](https://github.com/e-dream-ai/studio), on its own host. The code both apps use comes from [`@infinidream/shared`](https://www.npmjs.com/package/@infinidream/shared) on npm ([e-dream-ai/shared](https://github.com/e-dream-ai/shared)).

## Requirements

- Node 26 (see `.nvmrc`; pnpm also downloads it to run the scripts)
- pnpm 12 (see `packageManager` in `package.json`)

npm and `npx` stop with `EBADDEVENGINES` on any other Node version, so run tools with `pnpm exec <tool>`.

## Run locally

```bash
cp .env.example .env   # then fill in the values
pnpm install
pnpm dev
```

The app runs on [http://localhost:5173](http://localhost:5173).

### Full stack

1. Start the backend from `e-dream-ai/backend` (`pnpm install`, then `pnpm dev`). `presign-service` is no longer needed.
2. Start this app with `pnpm dev`.
3. For studio, also run `pnpm dev` in `e-dream-ai/studio`. It runs on [http://localhost:5174](http://localhost:5174) and needs `STUDIO_URL=http://localhost:5174` in the backend's env. Studio has no sign-in page of its own and sends you here to log in.

## Environment variables

| Variable                 | Purpose                                                                     |
| ------------------------ | --------------------------------------------------------------------------- |
| `VITE_BACKEND_URL`       | API base URL, for example `http://localhost:8080/api/v1`                    |
| `VITE_SOCKET_URL`        | WebSocket URL, for example `ws://localhost:8080`                            |
| `VITE_STUDIO_URL`        | Origin of the studio app. Links to studio and old `/studio/...` URLs use it |
| `VITE_FRONTEND_URL`      | Origin of this app                                                          |
| `VITE_BUGSNAG_API_KEY`   | Bugsnag error tracking                                                      |
| `VITE_GA_MEASUREMENT_ID` | Google Analytics                                                            |
| `VITE_GTM_ID`            | Google Tag Manager                                                          |

A build fails when `VITE_STUDIO_URL` is missing or is not an http(s) URL. The dev and preview servers fall back to `http://localhost:5174`.

`VITE_COMMIT_REF`, `VITE_BRANCH` and `VITE_BUILD_DATE` are set by `vite.config.ts` at build time; do not set them yourself.

## Commands

```bash
pnpm dev             # dev server on :5173
pnpm build           # production build (tsc + vite build --mode prod) into dist
pnpm build:stage     # staging build (tsc + vite build --mode stage)
pnpm serve           # preview the build on :4173
pnpm test            # vitest, single run
pnpm test:watch
pnpm type-check
pnpm lint
pnpm lint:fix
pnpm prettier:check
pnpm prettier        # fix formatting
```

The build modes are `development`, `stage` and `prod` (not `production`).

CI (`.github/workflows/lint.yml` and `sanity.yml`) runs lint, type check, Prettier, tests, a build and a smoke test of the built app on every pull request and on pushes to `main` and `stage`. A commit hook runs ESLint and Prettier on the staged files.

## Project structure

```
./src
├── api/            # API hooks used only by this app
├── components/     # Pages and components
├── constants/      # Constants
├── context/        # Web player, desktop client and other app contexts
├── hooks/          # Hooks
├── i18n/           # The app's strings
├── routes/         # Router and route guards
├── utils/          # Utils
└── main.tsx        # Entry file
```

## Shared code

Anything this app and studio both need lives in `@infinidream/shared`. Change it in the `shared` repo; every merge to its `main` publishes a new patch version. Then take it here:

```bash
pnpm up @infinidream/shared --latest
```

To try a change before it is published, run `pnpm build` in a local clone of `shared` and link it with `pnpm link ../shared`. Undo the link with `pnpm install` before committing.

## Deployment

Cloudflare Pages builds this repo: build command `pnpm build`, output directory `dist`. The environment variables above are set per Pages project in the Cloudflare dashboard.

- `stage` deploys to staging ([stage.infinidream.ai](https://stage.infinidream.ai)).
- `main` deploys to alpha, which is production ([alpha.infinidream.ai](https://alpha.infinidream.ai)).

Work goes in a `feat/...` or `fix/...` branch with a pull request into `stage`. Once it is tested on stage, merge `stage` into `main` to release it.

Studio deploys from its own repo and `@infinidream/shared` from npm, so a release of this app does not change them.

What the build adds for Pages:

- A `_redirects` file that sends old `/studio/...` URLs to the same path on the studio host, and serves `index.html` for every other path.
- The response headers in `public/_headers`. Its content security policy is report-only, so when the app starts loading from a new origin, add the origin there.
- On Pages, if `VITE_BUGSNAG_API_KEY` is set, source maps are uploaded to Bugsnag and then deleted from `dist`, so they are never served.

## License

[AGPL-3.0](LICENSE)
