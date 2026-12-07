import {
  getUserFeedFilterData,
  USER_FEED_TYPES,
} from "@/constants/feed.constants";
import type { UserFeedType } from "@/types/feed.types";
import { useTranslation } from "react-i18next";

const VOTE_FEED_TYPES: ReadonlySet<string> = new Set<UserFeedType>([
  USER_FEED_TYPES.UPVOTE,
  USER_FEED_TYPES.DOWNVOTE,
]);

type UserFeedAccess = {
  isUserAdmin: boolean;
  isOwnProfile: boolean;
};

const canSeeFeedType = (
  type: string,
  { isUserAdmin, isOwnProfile }: UserFeedAccess,
): boolean => {
  if (type === USER_FEED_TYPES.HIDDEN) return isUserAdmin;
  if (VOTE_FEED_TYPES.has(type)) return isUserAdmin || isOwnProfile;
  return true;
};

export const useUserFeedFilter = (access: UserFeedAccess) => {
  const { t } = useTranslation();

  return getUserFeedFilterData(t).filter((option) =>
    canSeeFeedType(option.value, access),
  );
};
