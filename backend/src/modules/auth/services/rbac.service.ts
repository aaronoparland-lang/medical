import { Injectable, Logger } from '@nestjs/common';
import { Role, RoleHierarchy, hasRolePrivilege } from '../../../common/enums/role.enum';

interface ResourcePermission {
  resource: string;
  action: 'create' | 'read' | 'update' | 'delete' | 'manage';
  requiredRole: Role;
}

@Injectable()
export class RbacService {
  private readonly logger = new Logger(RbacService.name);
  
  private readonly permissions: ResourcePermission[] = [
    // Course Management
    { resource: 'courses', action: 'create', requiredRole: Role.TEACHER },
    { resource: 'courses', action: 'read', requiredRole: Role.STUDENT },
    { resource: 'courses', action: 'update', requiredRole: Role.TEACHER },
    { resource: 'courses', action: 'delete', requiredRole: Role.ADMIN },
    
    // Clinical Cases
    { resource: 'clinical-cases', action: 'create', requiredRole: Role.INSTRUCTOR },
    { resource: 'clinical-cases', action: 'read', requiredRole: Role.STUDENT },
    { resource: 'clinical-cases', action: 'update', requiredRole: Role.INSTRUCTOR },
    { resource: 'clinical-cases', action: 'delete', requiredRole: Role.ADMIN },
    
    // Medical Records
    { resource: 'medical-records', action: 'create', requiredRole: Role.ATTENDING },
    { resource: 'medical-records', action: 'read', requiredRole: Role.INSTRUCTOR },
    { resource: 'medical-records', action: 'update', requiredRole: Role.ATTENDING },
    { resource: 'medical-records', action: 'delete', requiredRole: Role.ADMIN },
    
    // User Management
    { resource: 'users', action: 'create', requiredRole: Role.ADMIN },
    { resource: 'users', action: 'read', requiredRole: Role.TEACHER },
    { resource: 'users', action: 'update', requiredRole: Role.ADMIN },
    { resource: 'users', action: 'delete', requiredRole: Role.ADMIN },
    
    // Analytics
    { resource: 'analytics', action: 'read', requiredRole: Role.TEACHER },
    { resource: 'analytics', action: 'manage', requiredRole: Role.ADMIN },
  ];

  async canAccess(
    userRole: Role,
    resource: string,
    action: string,
  ): Promise<boolean> {
    const permission = this.permissions.find(
      p => p.resource === resource && p.action === action,
    );

    if (!permission) {
      this.logger.warn(
        `No permission defined for resource: ${resource}, action: ${action}`,
      );
      return false;
    }

    const hasPermission = hasRolePrivilege(userRole, permission.requiredRole);
    
    if (!hasPermission) {
      this.logger.debug(
        `Access denied for role ${userRole} to ${action} ${resource}. Required role: ${permission.requiredRole}`,
      );
    }

    return hasPermission;
  }

  async getUserPermissions(userRole: Role): Promise<ResourcePermission[]> {
    return this.permissions.filter(permission =>
      hasRolePrivilege(userRole, permission.requiredRole),
    );
  }
}
