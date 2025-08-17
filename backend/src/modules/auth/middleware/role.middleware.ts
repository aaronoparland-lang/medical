import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { Role, RoleHierarchy } from '../../common/enums/role.enum';

@Injectable()
export class RoleMiddleware implements NestMiddleware {
  private readonly logger = new Logger(RoleMiddleware.name);

  private readonly RESOURCE_ROLE_MAP = {
    '/api/admin': Role.ADMIN,
    '/api/courses/manage': Role.TEACHER,
    '/api/clinical-cases': Role.INSTRUCTOR,
    '/api/medical-records': Role.ATTENDING,
  };

  use(req: Request, res: Response, next: NextFunction) {
    const user = req.user as { role: string };
    if (!user) {
      next();
      return;
    }

    // Add role info to request for use in controllers
    (req as any).userRole = user.role;
    (req as any).roleLevel = RoleHierarchy[user.role as Role] || 0;

    // Log access attempts for sensitive endpoints
    const path = req.path;
    const requiredRole = this.getRequiredRoleForPath(path);
    
    if (requiredRole && !this.hasAccess(user.role as Role, requiredRole)) {
      this.logger.warn(
        `Access denied to ${path} for user with role ${user.role}. Required role: ${requiredRole}`,
      );
    }

    next();
  }

  private getRequiredRoleForPath(path: string): Role | null {
    return Object.entries(this.RESOURCE_ROLE_MAP).reduce((required, [pattern, role]) => {
      if (path.startsWith(pattern)) {
        return role;
      }
      return required;
    }, null);
  }

  private hasAccess(userRole: Role, requiredRole: Role): boolean {
    return RoleHierarchy[userRole] >= RoleHierarchy[requiredRole];
  }
}
