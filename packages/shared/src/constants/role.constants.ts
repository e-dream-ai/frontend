import type { RoleType } from "../types/role.types";

export const ROLES = {
  USER_GROUP: "user-group",
  ADMIN_GROUP: "admin-group",
  CREATOR_GROUP: "creator-group",
} as const satisfies Record<string, RoleType>;

export const ROLES_NAMES: Record<RoleType, string> = {
  [ROLES.USER_GROUP]: "roles.user_group",
  [ROLES.ADMIN_GROUP]: "roles.admin_group",
  [ROLES.CREATOR_GROUP]: "roles.creator_group",
};
