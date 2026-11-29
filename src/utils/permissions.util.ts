import { ROLE_PERMISSIONS } from "@infinidream/shared/constants/permissions.constants";
import { ROLES } from "@infinidream/shared/constants/role.constants";
import { Permission, RoleType } from "@infinidream/shared/types/role.types";

export const getRolePermissions = (role?: RoleType): Permission[] => {
  if (role === ROLES.ADMIN_GROUP) return ROLE_PERMISSIONS[ROLES.ADMIN_GROUP];
  else if (role === ROLES.USER_GROUP) return ROLE_PERMISSIONS[ROLES.USER_GROUP];
  else if (role === ROLES.CREATOR_GROUP)
    return ROLE_PERMISSIONS[ROLES.CREATOR_GROUP];
  return [];
};
