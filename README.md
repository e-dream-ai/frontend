# infinidream frontend

The main infinidream web app: feed, playlists, dreams, the web player and remote control, profile and sign-in.

Studio (the projects page and the editors) is a separate app in [e-dream-ai/studio](https://github.com/e-dream-ai/studio), on its own host. The code both apps use comes from `@infinidream/shared`, installed from its own repo ([e-dream-ai/shared](https://github.com/e-dream-ai/shared)).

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

CI (`.github/workflows/lint.yml` and `sanity.yml`) runs lint, type check, Prettier, tests, a build and a smoke test of the built app on every pull request and on pushes to `main` and `stage`. It also checks the peer dependency versions and which build of `shared` is installed. A commit hook runs ESLint and Prettier on the staged files.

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

Anything this app and studio both need lives in `@infinidream/shared`. Change it in the `shared` repo. Every push there compiles the branch to a matching build branch, and this app installs `github:e-dream-ai/shared#build/main`. The lockfile pins one exact build, and it is updated automatically: after a merge to `shared`, a pull request named "Update shared to ..." opens into `stage` here and merges itself when the checks pass. If it fails, make a pull request with both the update (`pnpm up @infinidream/shared`) and the changes this app needs.

**Working on both at once:** clone `shared` next to this repo, run `pnpm install` in it, and start this app with:

```bash
SHARED_LOCAL=1 pnpm dev
```

Vite then reads `../shared/src`, and edits there show in the browser by themselves. The dev server does not start if the two repos have different versions of a package they must share. Type checks still use the installed `shared`, so before merging, test against the build of your `shared` branch:

```bash
pnpm add "github:e-dream-ai/shared#build/<branch>"
```

Once `shared` is merged, switch back with `pnpm add "github:e-dream-ai/shared#build/main"`. CI does not let a feature build be merged, and it checks that the lockfile pins a commit of `build/main`.

**Urgent production fix:** when `shared`'s `main` has changes that are not ready, branch `hotfix/xyz` in `shared` from the commit production uses, and open a pull request into `main` here with `pnpm add "github:e-dream-ai/shared#build/hotfix/xyz"`. CI allows a hotfix build only in a pull request into `main` that does not come from `stage`. Afterwards merge the fix into `shared`'s `main`, merge `main` back into `stage` here, and switch `stage` back to `#build/main` before the next release.

React, React Query and the other peer dependencies of `shared` have exact versions, the same in `shared` and both apps. Upgrade them in `shared` first, then here together with the new build.

## Deployment

Cloudflare Pages builds this repo: build command `pnpm build`, output directory `dist`. The environment variables above are set per Pages project in the Cloudflare dashboard.

- `stage` deploys to staging ([stage.infinidream.ai](https://stage.infinidream.ai)).
- `main` deploys to alpha, which is production ([alpha.infinidream.ai](https://alpha.infinidream.ai)).

Work goes in a `feat/...` or `fix/...` branch with a pull request into `stage`. Once it is tested on stage, merge `stage` into `main` to release it.

Studio deploys from its own repo, so a release of this app does not change it.

What the build adds for Pages:

- A `_redirects` file that sends old `/studio/...` URLs to the same path on the studio host, and serves `index.html` for every other path.
- The response headers in `public/_headers`. Its content security policy is report-only, so when the app starts loading from a new origin, add the origin there.
- On Pages, if `VITE_BUGSNAG_API_KEY` is set, source maps are uploaded to Bugsnag and then deleted from `dist`, so they are never served.

## License

[AGPL-3.0](LICENSE)
