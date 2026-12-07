import type { TFunction } from "i18next";
import { z } from "zod";
import { selectOption } from "@infinidream/shared/schemas/form-fields";
import type { User } from "@infinidream/shared/types/auth.types";
import { HIDDEN, NSFW } from "@/constants/select.constants";
import { filterHiddenOption, filterNsfwOption } from "@/utils/select.util";
import { getUserName } from "@/utils/user.util";

type OwnedEntity = {
  user?: User;
  displayedOwner?: User;
  nsfw?: boolean;
  hidden?: boolean;
};

export const ownershipFields = {
  displayedOwner: selectOption(z.number()),
  nsfw: selectOption(z.string()),
  hidden: selectOption(z.string()),
};

type OwnershipOutput = z.output<z.ZodObject<typeof ownershipFields>>;

export const toOwnershipValues = (
  entity: OwnedEntity | undefined,
  isAdmin: boolean,
  t: TFunction,
) => ({
  /**
   * set displayedOwner
   * for admins always show displayedOwner
   * for normal users show displayedOwner, if doesn't exists, show user
   */
  displayedOwner: isAdmin
    ? {
        value: entity?.displayedOwner?.id,
        label: getUserName(entity?.displayedOwner),
      }
    : {
        value: entity?.displayedOwner?.id ?? entity?.user?.id,
        label: getUserName(entity?.displayedOwner ?? entity?.user),
      },
  nsfw: filterNsfwOption(entity?.nsfw, t),
  hidden: filterHiddenOption(entity?.hidden, t),
});

export const toOwnershipRequest = (
  { displayedOwner, nsfw, hidden }: OwnershipOutput,
  isAdmin: boolean,
) => ({
  displayedOwner: displayedOwner?.value,
  nsfw: nsfw?.value === NSFW.TRUE,
  // If user is admin, add allowed extra fields
  ...(isAdmin
    ? {
        hidden: hidden?.value === HIDDEN.TRUE,
      }
    : {}),
});
