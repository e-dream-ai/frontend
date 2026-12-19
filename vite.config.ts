import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv, type ConfigEnv, type Plugin } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import { z } from "zod";

const STUDIO_DEV_ORIGIN = "http://localhost:5174";
const LEGACY_STUDIO_PATH = "/studio";
const BUGSNAG_CLI = "@bugsnag/cli@3.10.7";
const APP_DIR = import.meta.dirname;
const SHARED_DIR = resolve(APP_DIR, "../shared");
const SHARED_LOCAL_CACHE_DIR = "node_modules/.vite-shared-local";
const FRAMEWORK_PACKAGES =
  /node_modules[\\/](?:react|react-dom|react-router|react-router-dom|scheduler|styled-components|@tanstack[\\/](?:react-query|query-core))[\\/]/;

const originSchema = z
  .url({ protocol: /^https?$/ })
  .transform((value) => new URL(value).origin);

const packageSchema = z.object({
  version: z.string(),
  peerDependencies: z.record(z.string(), z.string()).default({}),
});

const readPackage = (dir: string) =>
  packageSchema.parse(
    JSON.parse(readFileSync(join(dir, "package.json"), "utf8")),
  );

const git = (...args: string[]) => {
  try {
    return execFileSync("git", args, { stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim();
  } catch {
    return "unknown";
  }
};

const studioOriginFor = ({ mode, command }: ConfigEnv) => {
  const configured = loadEnv(mode, process.cwd(), "VITE_").VITE_STUDIO_URL;
  const fallback = command === "serve" ? STUDIO_DEV_ORIGIN : undefined;
  const origin = originSchema.safeParse(configured || fallback);

  if (!origin.success) {
    throw new Error(
      `VITE_STUDIO_URL must be set to an http(s) URL to build in "${mode}" mode. Received: ${JSON.stringify(
        configured,
      )}`,
    );
  }

  return origin.data;
};

const hostRedirects = (studioOrigin: string): Plugin => ({
  name: "host-redirects",
  apply: "build",
  generateBundle() {
    this.emitFile({
      type: "asset",
      fileName: "_redirects",
      source: [
        `${LEGACY_STUDIO_PATH} ${studioOrigin}/ 302`,
        `${LEGACY_STUDIO_PATH}/* ${studioOrigin}/:splat 302`,
        "/* /index.html 200",
        "",
      ].join("\n"),
    });
  },
});

const bugsnagKeyFor = ({ mode, command }: ConfigEnv) =>
  command === "build" && process.env.CF_PAGES === "1"
    ? loadEnv(mode, process.cwd(), "VITE_").VITE_BUGSNAG_API_KEY || undefined
    : undefined;

const sourceMapUpload = (apiKey: string, appVersion: string): Plugin => {
  let outDir = "dist";

  return {
    name: "source-map-upload",
    apply: "build",
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    writeBundle() {
      try {
        execFileSync(
          "pnpm",
          [
            "dlx",
            "--allow-build=@bugsnag/cli",
            BUGSNAG_CLI,
            "upload",
            "js",
            `--api-key=${apiKey}`,
            `--version-name=${appVersion}`,
            "--base-url=*/",
            "--overwrite",
            "--retries=2",
            outDir,
          ],
          { stdio: "inherit" },
        );
      } catch {
        this.warn("Source maps were not uploaded to Bugsnag.");
      }

      for (const file of readdirSync(outDir, {
        recursive: true,
        encoding: "utf8",
      })) {
        if (file.endsWith(".map")) rmSync(join(outDir, file));
      }
    },
  };
};

// With SHARED_LOCAL=1 the dev server reads ../shared/src instead of the
// installed package, so an edit there shows at once. Both repos have their own
// node_modules, so the packages that must exist only once (the peers of shared)
// are taken from this app, which needs to have the versions shared expects.
const localShared = (): Plugin => ({
  name: "local-shared",
  apply: (_, { command, isPreview }) =>
    process.env.SHARED_LOCAL === "1" && command === "serve" && !isPreview,
  config() {
    const peers = readPackage(SHARED_DIR).peerDependencies;
    const mismatches = Object.entries(peers).flatMap(([name, wanted]) => {
      const { version } = readPackage(join(APP_DIR, "node_modules", name));
      return version === wanted
        ? []
        : [`${name}: shared needs ${wanted}, this app has ${version}`];
    });

    if (mismatches.length > 0) {
      throw new Error(
        `../shared does not match this app:\n${mismatches.join("\n")}`,
      );
    }

    return {
      cacheDir: SHARED_LOCAL_CACHE_DIR,
      resolve: {
        dedupe: Object.keys(peers),
        alias: [
          {
            find: /^@infinidream\/shared\/(.*)$/,
            replacement: `${SHARED_DIR}/src/$1`,
          },
        ],
      },
      server: { fs: { allow: [APP_DIR, SHARED_DIR] } },
    };
  },
});

// https://vitejs.dev/config/
export default defineConfig((env) => {
  const studioOrigin = studioOriginFor(env);
  const commitRef = git("rev-parse", "--short", "HEAD");
  const bugsnagKey = bugsnagKeyFor(env);

  return {
    server: { host: true, port: 5173, strictPort: true },
    preview: { port: 4173, strictPort: true },
    worker: { format: "es" },
    resolve: { tsconfigPaths: true },
    legacy: { inconsistentCjsInterop: true },
    optimizeDeps: { exclude: ["@jsquash/webp"] },
    build: {
      sourcemap: bugsnagKey ? "hidden" : false,
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              { name: "framework", test: FRAMEWORK_PACKAGES, priority: 10 },
            ],
          },
        },
      },
    },
    plugins: [
      react(),
      localShared(),
      hostRedirects(studioOrigin),
      bugsnagKey ? sourceMapUpload(bugsnagKey, commitRef) : null,
      VitePWA({
        selfDestroying: true,
        manifestFilename: "manifest.json",
        manifest: {
          name: "infinidream",
          short_name: "infinidream",
          description: "infinidream remote control app",
          theme_color: "#ffdab7",
          background_color: "#ffdab7",
          screenshots: [
            {
              src: "screenshot-1.jpeg",
              sizes: "3016x2020",
              form_factor: "wide",
            },
            {
              src: "screenshot-2.jpeg",
              sizes: "850x1852",
              form_factor: "narrow",
            },
          ],
          icons: [
            {
              purpose: "maskable",
              sizes: "192x192",
              src: "icons/maskable/maskable_icon_x192.png",
              type: "image/png",
            },
            {
              purpose: "maskable",
              sizes: "512x512",
              src: "icons/maskable/maskable_icon_x512.png",
              type: "image/png",
            },
          ],
        },
      }),
    ],
    define: {
      "import.meta.env.VITE_COMMIT_REF": JSON.stringify(commitRef),
      "import.meta.env.VITE_BRANCH": JSON.stringify(
        process.env.CF_PAGES_BRANCH ?? git("rev-parse", "--abbrev-ref", "HEAD"),
      ),
      "import.meta.env.VITE_BUILD_DATE": JSON.stringify(
        new Date().toISOString(),
      ),
      "import.meta.env.VITE_STUDIO_URL": JSON.stringify(studioOrigin),
    },
  };
});
