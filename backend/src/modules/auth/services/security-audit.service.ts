import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from '../../../common/enums/role.enum';

@Injectable()
export class SecurityAuditService {
  private readonly logger = new Logger(SecurityAuditService.name);

  private readonly sensitiveActions = new Set([
    'user:create',
    'user:delete',
    'user:role-change',
    'medical-record:access',
    'medical-record:modify',
    'system:config-change',
    'auth:login-failed',
    'auth:password-reset',
  ]);

  constructor(
    @InjectRepository(SecurityAudit)
    private readonly auditRepo: Repository<SecurityAudit>,
  ) {}

  async logAction(params: {
    action: string;
    userId: string;
    userRole: Role;
    targetId?: string;
    targetType?: string;
    ipAddress: string;
    details?: Record<string, any>;
    status: 'success' | 'failure';
  }): Promise<void> {
    const { action, userId, userRole, targetId, targetType, ipAddress, details, status } = params;

    const isSensitive = this.sensitiveActions.has(action);
    
    const audit = this.auditRepo.create({
      action,
      userId,
      userRole,
      targetId,
      targetType,
      ipAddress,
      details,
      status,
      isSensitive,
      timestamp: new Date(),
    });

    await this.auditRepo.save(audit);

    if (isSensitive || status === 'failure') {
      this.logger.warn({
        message: 'Security audit event logged',
        ...params,
        timestamp: audit.timestamp,
      });
    }
  }

  async getRecentFailedActions(minutes: number = 15): Promise<SecurityAudit[]> {
    const cutoff = new Date();
    cutoff.setMinutes(cutoff.getMinutes() - minutes);

    return this.auditRepo.find({
      where: {
        status: 'failure',
        timestamp: { $gte: cutoff },
      },
      order: { timestamp: 'DESC' },
    });
  }

  async getUserActionHistory(userId: string): Promise<SecurityAudit[]> {
    return this.auditRepo.find({
      where: { userId },
      order: { timestamp: 'DESC' },
      take: 100,
    });
  }

  async getSensitiveActionsByRole(role: Role): Promise<SecurityAudit[]> {
    return this.auditRepo.find({
      where: {
        userRole: role,
        isSensitive: true,
      },
      order: { timestamp: 'DESC' },
      take: 50,
    });
  }
}
