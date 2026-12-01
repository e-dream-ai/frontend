import { defineConfig, mergeConfig } from "vite";
import { appConfig, appOrigin } from "../../vite.base";

// https://vitejs.dev/config/
export default defineConfig((env) =>
  mergeConfig(appConfig("studio"), {
    define: {
      "import.meta.env.VITE_FRONTEND_URL": JSON.stringify(
        appOrigin("web", env),
      ),
    },
  }),
);
