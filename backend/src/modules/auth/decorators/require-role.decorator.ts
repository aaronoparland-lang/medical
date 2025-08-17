import { applyDecorators, SetMetadata, UseGuards } from '@nestjs/common';
import { Role } from '../../common/enums/role.enum';
import { JwtAuthGuard } from '../jwt-auth.guard';
import { RolesGuard } from '../guards/roles.guard';

export interface RoleAndPermission {
  roles: Role[];
  resource?: string;
  action?: string;
}

export const ROLES_KEY = 'roles';
export const RESOURCE_KEY = 'resource';
export const ACTION_KEY = 'action';

export function RequireRole(roleConfig: Role | Role[] | RoleAndPermission) {
  if (Array.isArray(roleConfig) || roleConfig instanceof Role) {
    const roles = Array.isArray(roleConfig) ? roleConfig : [roleConfig];
    return applyDecorators(
      SetMetadata(ROLES_KEY, roles),
      UseGuards(JwtAuthGuard, RolesGuard),
    );
  }

  const { roles, resource, action } = roleConfig as RoleAndPermission;
  return applyDecorators(
    SetMetadata(ROLES_KEY, roles),
    SetMetadata(RESOURCE_KEY, resource),
    SetMetadata(ACTION_KEY, action),
    UseGuards(JwtAuthGuard, RolesGuard),
  );
}
