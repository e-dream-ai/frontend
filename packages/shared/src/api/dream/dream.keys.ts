export const DREAM_QUERY_KEY = "getDream";
export const DREAMS_QUERY_KEY = "getDreams";
export const MY_DREAMS_QUERY_KEY = "getMyDreams";

export const dreamKeys = {
  detail: (uuid?: string) => [DREAM_QUERY_KEY, uuid],
};
