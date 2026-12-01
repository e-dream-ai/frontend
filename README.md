## Requeriments

- node 20.x.x
- pnpm 10.x.x

## Project structure

A pnpm workspace with two apps that build and deploy separately, and one package they share.

```
./apps/web          # Main app (http://localhost:5173)
./apps/studio       # Studio: the projects page and the editors (http://localhost:5174)
./packages/shared   # Code both apps use, imported as @infinidream/shared/...
```

Each app has the same layout:

```
./src
├── api/            # Api hooks
├── components/     # Project components
├── constants/      # Project constants
├── hooks/          # Hooks
├── routes/         # Routes
├── utils/          # Utils
└── main.tsx        # Entry file
```

## Run locally

Install pnpm:

```bash
npm install -g pnpm
```

Copy env file, replace data with correct environment info.

```bash
cp .env.example .env
```

Install all packages

```bash
pnpm install
```

Then you can run:

```bash
pnpm run dev
```

Runs the main app in the development mode.\
Open [http://localhost:5173](http://localhost:5173) to view it in the browser.

`pnpm run dev:studio` runs studio on [http://localhost:5174](http://localhost:5174), and `pnpm run dev:all` runs both. Both apps read the `.env` file at the repo root.

The page will reload if you make edits.\
You will also see any lint errors in the console.

## Run full stack locally

Make sure you already have the env files ready.

1. ~~Start `presign-service` first~~ (**deprecated** — no longer required):

   > **Note:** `presign-service` is deprecated and no longer needed to run the full stack locally.

2. Start `backend` in a new terminal:

```bash
cd backend
pnpm i
pnpm dev
```

3. Start `frontend` in a new terminal:

```bash
cd frontend
pnpm i
pnpm dev
```

After all three are running, the app should be ready.

## Build

Run build command

```bash
pnpm run build
```

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

## Deployment process

### Stage

- When you merge a change from a branch feat/name or fix/name to stage, or push changes directly to stage a deploy review on netlify. Only owners might deploy directly without permissions.
- To trigger a deploy on netlify, go to netlify dashboard and find stage app > **deploys** on sidemenu, find **trigger deploy** > **deploy site**
- Deploy will be trigger, wait for the build and deploy should be done.

### Production

- When you merge a change from stage branch to production brach (**main**), or push changes directly to production (**main**) a deploy review will be created on netlify. Only owners might deploy directly without permissions.
- To trigger a deploy to production (**main**) on netlify, go to netlify dashboard and find stage app > **deploys** on sidemenu, find **trigger deploy** > **deploy site**
- Deploy will be trigger, wait for the build and deploy should be done.

#### Note

On Netlify, we use "prod" instead of "production" value, since "production" removes dev dependencies, needed to build this project, read [here](https://docs.netlify.com/configure-builds/manage-dependencies/#node-js-environment).

changed.
