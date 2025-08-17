import { Injectable, CanActivate, ExecutionContext, Logger } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { Role, RoleHierarchy, hasRolePrivilege } from '../../common/enums/role.enum';

@Injectable()
export class RolesGuard implements CanActivate {
  private readonly logger = new Logger(RolesGuard.name);

  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();
    
    if (!user || !user.role) {
      this.logger.warn('Access denied: No user or role found in request');
      return false;
    }

    // Get the minimum required role level
    const minRequiredRole = requiredRoles.reduce((min, role) => 
      RoleHierarchy[role] < RoleHierarchy[min] ? role : min
    , requiredRoles[0]);

    const hasAccess = hasRolePrivilege(user.role as Role, minRequiredRole);

    if (!hasAccess) {
      this.logger.warn(`Access denied: User role ${user.role} insufficient for required role ${minRequiredRole}`);
    }

    return hasAccess;
  }
}
