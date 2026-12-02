import { defineConfig, mergeConfig, type Plugin } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import { appConfig, appOrigin } from "../../vite.base";

const LEGACY_STUDIO_PATH = "/studio";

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
  const studioOrigin = appOrigin("studio", env);

  return mergeConfig(appConfig("web"), {
    plugins: [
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
      "import.meta.env.VITE_STUDIO_URL": JSON.stringify(studioOrigin),
    },
  });
});
