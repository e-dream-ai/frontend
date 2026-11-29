import { useQuery } from "@tanstack/react-query";
import { JSON_HEADERS } from "../../../constants/auth.constants";
import { axiosClient } from "../../../client/axios.client";
import type { DreamResponse } from "./useDream";

export const CURRENT_DREAM_QUERY_KEY = "getCurrentDream";

const getCurrentDream = () =>
  axiosClient
    .get<DreamResponse>(`/v2/auth/dream/current`, { headers: JSON_HEADERS })
    .then((res) => res.data);

export const useCurrentDream = () =>
  useQuery<DreamResponse, Error>([CURRENT_DREAM_QUERY_KEY], getCurrentDream, {
    enabled: false,
  });

export default useCurrentDream;
