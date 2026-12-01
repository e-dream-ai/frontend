import type { RecentItemType } from "../../types/recent-item.types";

export const USER_QUERY_KEY = "getUser";
export const RECENT_ITEMS_QUERY_KEY = "getRecentItems";

export const userKeys = {
  all: () => [USER_QUERY_KEY],
  detail: (uuid?: string) => [USER_QUERY_KEY, uuid],
};

export const recentItemKeys = {
  byType: (type: RecentItemType) => [RECENT_ITEMS_QUERY_KEY, type],
};
