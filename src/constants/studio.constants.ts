import { STUDIO_ROUTES } from "@infinidream/shared/constants/routes.constants";

export const LEGACY_STUDIO_PATH = "/studio";

export const studioUrl = (path: string = STUDIO_ROUTES.PROJECTS) =>
  `${import.meta.env.VITE_STUDIO_URL}${path}`;
