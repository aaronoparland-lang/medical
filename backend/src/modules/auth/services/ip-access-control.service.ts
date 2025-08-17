import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Role } from '../../../common/enums/role.enum';
import * as ipRangeCheck from 'ip-range-check';

@Injectable()
export class IpAccessControlService {
  private readonly logger = new Logger(IpAccessControlService.name);
  private readonly restrictedRoles: Map<Role, string[]>;

  constructor(private configService: ConfigService) {
    // Initialize IP restrictions for sensitive roles
    this.restrictedRoles = new Map([
      [Role.ADMIN, this.parseIpRanges('ADMIN_ALLOWED_IPS')],
      [Role.ATTENDING, this.parseIpRanges('ATTENDING_ALLOWED_IPS')],
      [Role.INSTRUCTOR, this.parseIpRanges('INSTRUCTOR_ALLOWED_IPS')],
    ]);
  }

  private parseIpRanges(configKey: string): string[] {
    const ipRanges = this.configService.get<string>(configKey, '');
    return ipRanges.split(',').map(ip => ip.trim()).filter(Boolean);
  }

  async isIpAllowedForRole(ip: string, role: Role): Promise<boolean> {
    const allowedRanges = this.restrictedRoles.get(role);
    
    if (!allowedRanges) {
      // No IP restrictions for this role
      return true;
    }

    const isAllowed = allowedRanges.some(range => ipRangeCheck(ip, range));
    
    if (!isAllowed) {
      this.logger.warn(
        `IP access denied for role ${role}. IP: ${ip} not in allowed ranges`,
      );
    }

    return isAllowed;
  }

  async validateRequest(ip: string, role: Role): Promise<boolean> {
    const isAllowed = await this.isIpAllowedForRole(ip, role);
    
    if (!isAllowed) {
      this.logger.warn({
        message: 'IP-based access control denied',
        ip,
        role,
        timestamp: new Date().toISOString(),
      });
    }

    return isAllowed;
  }
}
