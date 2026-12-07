import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { RouteLoader } from "@infinidream/shared/components/route-loader/route-loader";
import { LEGACY_STUDIO_PATH, studioUrl } from "@/constants/studio.constants";

export const StudioRedirect = () => {
  const { pathname, search, hash } = useLocation();
  const studioPath = pathname.slice(LEGACY_STUDIO_PATH.length) || "/";

  useEffect(() => {
    window.location.replace(studioUrl(`${studioPath}${search}${hash}`));
  }, [studioPath, search, hash]);

  return <RouteLoader />;
};
