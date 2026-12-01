import React from "react";
import useAuth from "../hooks/useAuth";
import type { Permission, RoleType } from "../types/role.types";
import { getRolePermissions } from "../utils/permissions.util";

type PermissionContextType = {
  isAllowedTo: (props: {
    permission: Permission;
    isOwner?: boolean;
  }) => boolean;
};

// Default behaviour for the Permission Provider Context
const defaultBehaviour: PermissionContextType = {
  isAllowedTo: () => false,
};

// Create context
const PermissionContext =
  React.createContext<PermissionContextType>(defaultBehaviour);

/**
 *  Receive user permissions as parameter
 */
export const PermissionProvider: React.FC<{ children?: React.ReactNode }> = ({
  children,
}) => {
  const { user } = useAuth();
  const permissions: Permission[] = getRolePermissions(
    user?.role?.name as RoleType,
  );

  /**
   *  Verify if requested permission is available in array of user permissions
   */
  const isAllowedTo = (props: {
    permission: Permission;
    isOwner?: boolean;
  }) => {
    if (props.isOwner) return true;
    return permissions.includes(props.permission);
  };

  /**
   *  Component will render its children wrapped around a PermissionContext's provide
   */
  return (
    <PermissionContext.Provider value={{ isAllowedTo }}>
      {children}
    </PermissionContext.Provider>
  );
};

export default PermissionContext;
