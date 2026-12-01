import { createBrowserRouter } from "react-router-dom";
import { STUDIO_ROUTES } from "@infinidream/shared/constants/routes.constants";
import { StudioProjectsPage } from "@/studio-projects.page";
import { StudioPage } from "@/studio.page";
import { NotFound } from "@/components/not-found";
import { RouteError } from "./route-error";
import { StudioGuard } from "./studio-guard";

export const router = createBrowserRouter([
  {
    element: <StudioGuard />,
    errorElement: <RouteError />,
    children: [
      { path: STUDIO_ROUTES.PROJECTS, element: <StudioProjectsPage /> },
      { path: STUDIO_ROUTES.EDITOR, element: <StudioPage /> },
      { path: STUDIO_ROUTES.PROJECT, element: <StudioPage /> },
      { path: "*", element: <NotFound /> },
    ],
  },
]);
