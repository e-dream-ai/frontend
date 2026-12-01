import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { loadEnv, type ConfigEnv, type UserConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";
import { z } from "zod";

const ENV_DIR = fileURLToPath(new URL(".", import.meta.url));

const APPS = {
  web: { port: 5173, previewPort: 4173, urlVariable: "VITE_FRONTEND_URL" },
  studio: { port: 5174, previewPort: 4174, urlVariable: "VITE_STUDIO_URL" },
} as const;

type AppName = keyof typeof APPS;

const originSchema = z
  .url({ protocol: /^https?$/ })
  .transform((value) => new URL(value).origin);

const git = (...args: string[]) => {
  try {
    return execFileSync("git", args, { stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim();
  } catch {
    return "unknown";
  }
};

export const appOrigin = (app: AppName, { mode, command }: ConfigEnv) => {
  const { port, urlVariable } = APPS[app];
  const configured = loadEnv(mode, ENV_DIR, "VITE_")[urlVariable];
  const fallback = command === "serve" ? `http://localhost:${port}` : undefined;
  const origin = originSchema.safeParse(configured || fallback);

  if (!origin.success) {
    throw new Error(
      `${urlVariable} must be set to an http(s) URL to build in "${mode}" mode. Received: ${JSON.stringify(
        configured,
      )}`,
    );
  }

  return origin.data;
};

export const appConfig = (app: AppName): UserConfig => ({
  envDir: ENV_DIR,
  server: { host: true, port: APPS[app].port, strictPort: true },
  preview: { port: APPS[app].previewPort, strictPort: true },
  worker: { format: "es", plugins: () => [tsconfigPaths()] },
  optimizeDeps: { exclude: ["@jsquash/webp"] },
  plugins: [react(), tsconfigPaths()],
  define: {
    "import.meta.env.VITE_COMMIT_REF": JSON.stringify(
      git("rev-parse", "--short", "HEAD"),
    ),
    "import.meta.env.VITE_BRANCH": JSON.stringify(
      process.env.CF_PAGES_BRANCH ?? git("rev-parse", "--abbrev-ref", "HEAD"),
    ),
    "import.meta.env.VITE_BUILD_DATE": JSON.stringify(new Date().toISOString()),
  },
  build: { target: "esnext" },
});
