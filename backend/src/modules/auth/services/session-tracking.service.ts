import { Injectable, Logger } from '@nestjs/common';
import { RedisService } from '../../redis/redis.service';
import { Role } from '../../../common/enums/role.enum';

interface SessionInfo {
  userId: string;
  role: Role;
  deviceInfo: string;
  ipAddress: string;
  lastActivity: Date;
}

@Injectable()
export class SessionTrackingService {
  private readonly logger = new Logger(SessionTrackingService.name);
  private readonly prefix = 'session:';
  private readonly userSessionsPrefix = 'user-sessions:';

  // Maximum concurrent sessions by role
  private readonly maxSessions = {
    [Role.ADMIN]: 2,
    [Role.ATTENDING]: 3,
    [Role.INSTRUCTOR]: 5,
    [Role.TEACHER]: 5,
    [Role.STUDENT]: 3,
  };

  constructor(private readonly redisService: RedisService) {}

  async trackSession(sessionId: string, sessionInfo: SessionInfo): Promise<void> {
    const userSessionsKey = `${this.userSessionsPrefix}${sessionInfo.userId}`;
    
    // Check concurrent sessions
    const currentSessions = await this.redisService.getSetMembers(userSessionsKey);
    const maxAllowed = this.maxSessions[sessionInfo.role] || 1;

    if (currentSessions.length >= maxAllowed) {
      // Remove oldest session if limit exceeded
      const oldestSession = await this.getOldestSession(currentSessions);
      if (oldestSession) {
        await this.removeSession(oldestSession, sessionInfo.userId);
        this.logger.warn(
          `Removed oldest session for user ${sessionInfo.userId} due to concurrent session limit`,
        );
      }
    }

    // Store new session
    await this.redisService.set(
      `${this.prefix}${sessionId}`,
      JSON.stringify(sessionInfo),
      86400, // 24 hours TTL
    );
    
    // Add to user's sessions set
    await this.redisService.addToSet(userSessionsKey, sessionId);

    this.logger.log(
      `New session tracked for user ${sessionInfo.userId} (${sessionInfo.role})`,
    );
  }

  async validateSession(sessionId: string): Promise<boolean> {
    const session = await this.getSession(sessionId);
    if (!session) {
      return false;
    }

    // Update last activity
    session.lastActivity = new Date();
    await this.redisService.set(
      `${this.prefix}${sessionId}`,
      JSON.stringify(session),
      86400,
    );

    return true;
  }

  async removeSession(sessionId: string, userId: string): Promise<void> {
    await this.redisService.del(`${this.prefix}${sessionId}`);
    await this.redisService.removeFromSet(
      `${this.userSessionsPrefix}${userId}`,
      sessionId,
    );
  }

  async getUserSessions(userId: string): Promise<SessionInfo[]> {
    const sessionIds = await this.redisService.getSetMembers(
      `${this.userSessionsPrefix}${userId}`,
    );
    
    const sessions = await Promise.all(
      sessionIds.map(id => this.getSession(id)),
    );

    return sessions.filter(Boolean);
  }

  private async getSession(sessionId: string): Promise<SessionInfo | null> {
    const data = await this.redisService.get(`${this.prefix}${sessionId}`);
    return data ? JSON.parse(data) : null;
  }

  private async getOldestSession(sessionIds: string[]): Promise<string | null> {
    const sessions = await Promise.all(
      sessionIds.map(async id => ({
        id,
        info: await this.getSession(id),
      })),
    );

    return sessions
      .filter(s => s.info)
      .sort((a, b) => 
        new Date(a.info!.lastActivity).getTime() -
        new Date(b.info!.lastActivity).getTime()
      )[0]?.id || null;
  }
}
