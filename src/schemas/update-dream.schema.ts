export type UpdateDreamRequestValues = {
  name: string;
  description?: string;
  prompt?: string;
  sourceUrl?: string;
  activityLevel?: number;
  featureRank?: number;
  displayedOwner?: number;
  startKeyframe?: string | null;
  endKeyframe?: string | null;
  nsfw?: boolean;
  hidden?: boolean;
  ccbyLicense?: boolean;
};
