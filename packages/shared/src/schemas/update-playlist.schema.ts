export type UpdatePlaylistRequestValues = {
  uuid: string;
  values: {
    name: string;
    description?: string;
    prompt?: Record<string, unknown> | string;
    featureRank?: number;
    loops?: number;
    transitionTime?: number | null;
    displayedOwner?: number;
    nsfw?: boolean;
    hidden?: boolean;
  };
};
