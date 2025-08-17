/**
 * System-wide role definitions for access control
 */
export enum Role {
  STUDENT = 'student',
  TEACHER = 'teacher',
  INSTRUCTOR = 'instructor',
  ATTENDING = 'attending',
  ADMIN = 'admin',
}

/**
 * Role hierarchy and capabilities
 */
export const RoleHierarchy = {
  [Role.ADMIN]: 100,
  [Role.ATTENDING]: 80,
  [Role.INSTRUCTOR]: 60,
  [Role.TEACHER]: 40,
  [Role.STUDENT]: 20,
};

/**
 * Check if a role has sufficient privileges
 */
export function hasRolePrivilege(userRole: Role, requiredRole: Role): boolean {
  return RoleHierarchy[userRole] >= RoleHierarchy[requiredRole];
}
