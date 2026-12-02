import { zodResolver } from "@hookform/resolvers/zod";
import type { TFunction } from "i18next";
import moment from "moment";
import { z } from "zod";
import { FORMAT } from "@infinidream/shared/constants/moment.constants";
import {
  descriptionField,
  featureRankField,
  nameField,
  numericInput,
  unvalidated,
} from "@infinidream/shared/schemas/form-fields";
import type { UpdatePlaylistRequestValues } from "@infinidream/shared/schemas/update-playlist.schema";
import type { Playlist } from "@infinidream/shared/types/playlist.types";
import { parsePromptObject, serializeDreamPrompt } from "@/utils/dream.util";
import {
  ownershipFields,
  toOwnershipRequest,
  toOwnershipValues,
} from "./entity-ownership";

const parseFadeSeconds = (value: number | string | null | undefined) => {
  if (typeof value !== "string") return value;
  return value.trim() === "" ? null : Number(value.replace(",", "."));
};

const displayOnlyFields = {
  user: z.string().optional(),
  created_at: z.string().optional(),
};

const UpdatePlaylistSchema = z.object({
  name: nameField,
  description: descriptionField,
  prompt: unvalidated<Record<string, unknown> | null>(),
  featureRank: featureRankField,
  loops: numericInput(
    z
      .number("Loops must be an integer")
      .int("loops must be an integer")
      .min(0, "loops must be greater than or equal to 0"),
  ).optional(),
  // Empty input means "auto": null, and the client picks the fade.
  // Accept "2,5" too: decimal keyboards in some locales only offer a comma.
  transitionTime: z.preprocess(
    parseFadeSeconds,
    z
      .number("Fade must be a number of seconds")
      .min(0, "transitionTime must be greater than or equal to 0")
      .max(60, "transitionTime must be less than or equal to 60")
      .nullish(),
  ),
  ...ownershipFields,
  ...displayOnlyFields,
});

export type UpdatePlaylistFormValues = z.input<typeof UpdatePlaylistSchema>;
export type UpdatePlaylistFormOutput = z.output<typeof UpdatePlaylistSchema>;

export const playlistEditForm = {
  resolver: zodResolver(UpdatePlaylistSchema),

  toValues: ({
    playlist,
    isAdmin,
    t,
  }: {
    playlist?: Playlist;
    isAdmin: boolean;
    t: TFunction;
  }) => ({
    name: playlist?.name,
    description: playlist?.description,
    prompt: parsePromptObject(playlist?.prompt),
    featureRank: playlist?.featureRank,
    loops: playlist?.loops ?? 0,
    transitionTime: playlist?.transitionTime ?? null,
    ...toOwnershipValues(playlist, isAdmin, t),
    user: playlist?.user?.name,
    created_at: moment(playlist?.created_at).format(FORMAT),
  }),

  toRequest: (
    uuid: string,
    data: UpdatePlaylistFormOutput,
    isAdmin: boolean,
  ): UpdatePlaylistRequestValues => ({
    uuid,
    values: {
      name: data.name,
      description: data.description,
      prompt: serializeDreamPrompt(data.prompt),
      featureRank: data.featureRank,
      loops: data.loops,
      // Send null explicitly so clearing the field resets it to auto.
      transitionTime: data.transitionTime ?? null,
      ...toOwnershipRequest(data, isAdmin),
    },
  }),
};
