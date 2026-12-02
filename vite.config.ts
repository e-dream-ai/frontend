import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv, type ConfigEnv, type Plugin } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import tsconfigPaths from "vite-tsconfig-paths";
import { z } from "zod";

const STUDIO_DEV_ORIGIN = "http://localhost:5174";
const LEGACY_STUDIO_PATH = "/studio";

const originSchema = z
  .url({ protocol: /^https?$/ })
  .transform((value) => new URL(value).origin);

const SHARED_PACKAGE = "@infinidream/shared";
const UNBUNDLED_DEPS = ["@jsquash/webp"];

const sharedManifest = z
  .object({
    dependencies: z.record(z.string(), z.string()),
    peerDependencies: z.record(z.string(), z.string()),
  })
  .parse(createRequire(import.meta.url)(`${SHARED_PACKAGE}/package.json`));

const sharedOptimizeDeps = {
  exclude: [SHARED_PACKAGE, ...UNBUNDLED_DEPS],
  include: [
    ...Object.keys(sharedManifest.dependencies)
      .filter(
        (name) => !name.startsWith("@types/") && !UNBUNDLED_DEPS.includes(name),
      )
      .map((name) => `${SHARED_PACKAGE} > ${name}`),
    ...Object.keys(sharedManifest.peerDependencies),
  ],
};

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

// https://vitejs.dev/config/
export default defineConfig((env) => {
  const studioOrigin = studioOriginFor(env);

  return {
    server: { host: true, port: 5173, strictPort: true },
    preview: { port: 4173, strictPort: true },
    worker: { format: "es", plugins: () => [tsconfigPaths()] },
    optimizeDeps: sharedOptimizeDeps,
    plugins: [
      react(),
      tsconfigPaths(),
      hostRedirects(studioOrigin),
      VitePWA({
        registerType: "autoUpdate",
        selfDestroying: true,
        devOptions: {
          enabled: true,
        },
        manifestFilename: "manifest.json",
        workbox: {
          mode: "production",
          globPatterns: ["**/*.{js,css,html,ico,png,svg,json,jpeg}"],
          runtimeCaching: [
            {
              urlPattern: ({ url, request }) =>
                url.origin === self.location.origin && request.method === "GET",
              handler: "NetworkFirst",
              options: {
                cacheName: "site-cache",
              },
            },
          ],
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024, // 5 MB
        },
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
      "import.meta.env.VITE_COMMIT_REF": JSON.stringify(
        git("rev-parse", "--short", "HEAD"),
      ),
      "import.meta.env.VITE_BRANCH": JSON.stringify(
        process.env.CF_PAGES_BRANCH ?? git("rev-parse", "--abbrev-ref", "HEAD"),
      ),
      "import.meta.env.VITE_BUILD_DATE": JSON.stringify(
        new Date().toISOString(),
      ),
      "import.meta.env.VITE_STUDIO_URL": JSON.stringify(studioOrigin),
    },
    build: { target: "esnext" },
  };
});
