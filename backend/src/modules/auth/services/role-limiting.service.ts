import { Injectable, Logger } from '@nestjs/common';
import { RedisService } from '../../redis/redis.service';
import { Role, RoleHierarchy } from '../../../common/enums/role.enum';

interface RateLimitConfig {
  points: number;    // Number of requests allowed
  duration: number;  // Time window in seconds
  blockDuration: number; // How long to block after limit exceeded (seconds)
}

@Injectable()
export class RoleLimitingService {
  private readonly logger = new Logger(RoleLimitingService.name);
  private readonly prefix = 'ratelimit:';

  // Rate limits by role and endpoint type
  private readonly limits = new Map<Role, Record<string, RateLimitConfig>>([
    [Role.ADMIN, {
      'api': { points: 1000, duration: 60, blockDuration: 300 },
      'auth': { points: 20, duration: 60, blockDuration: 600 },
      'medical': { points: 200, duration: 60, blockDuration: 300 },
    }],
    [Role.ATTENDING, {
      'api': { points: 500, duration: 60, blockDuration: 300 },
      'auth': { points: 10, duration: 60, blockDuration: 600 },
      'medical': { points: 150, duration: 60, blockDuration: 300 },
    }],
    [Role.INSTRUCTOR, {
      'api': { points: 300, duration: 60, blockDuration: 300 },
      'auth': { points: 10, duration: 60, blockDuration: 600 },
      'medical': { points: 100, duration: 60, blockDuration: 300 },
    }],
    [Role.TEACHER, {
      'api': { points: 200, duration: 60, blockDuration: 300 },
      'auth': { points: 10, duration: 60, blockDuration: 600 },
      'medical': { points: 50, duration: 60, blockDuration: 300 },
    }],
    [Role.STUDENT, {
      'api': { points: 100, duration: 60, blockDuration: 300 },
      'auth': { points: 5, duration: 60, blockDuration: 600 },
      'medical': { points: 20, duration: 60, blockDuration: 300 },
    }],
  ]);

  constructor(private readonly redisService: RedisService) {}

  private getKey(userId: string, endpointType: string): string {
    return `${this.prefix}${userId}:${endpointType}`;
  }

  private getBlockKey(userId: string, endpointType: string): string {
    return `${this.prefix}${userId}:${endpointType}:blocked`;
  }

  async isRateLimited(
    userId: string,
    role: Role,
    endpointType: string,
  ): Promise<boolean> {
    const blockKey = this.getBlockKey(userId, endpointType);
    const isBlocked = await this.redisService.exists(blockKey);

    if (isBlocked) {
      return true;
    }

    const key = this.getKey(userId, endpointType);
    const config = this.limits.get(role)?.[endpointType];

    if (!config) {
      return false; // No limits configured
    }

    const current = await this.redisService.increment(key);
    
    if (current === 1) {
      // First request in window, set expiry
      await this.redisService.expire(key, config.duration);
    }

    if (current > config.points) {
      // Limit exceeded, block the user
      await this.redisService.set(
        blockKey,
        'blocked',
        config.blockDuration,
      );

      this.logger.warn(
        `Rate limit exceeded for user ${userId} (${role}) on ${endpointType}`,
      );

      return true;
    }

    return false;
  }

  async getRemainingPoints(
    userId: string,
    role: Role,
    endpointType: string,
  ): Promise<number> {
    const config = this.limits.get(role)?.[endpointType];
    if (!config) {
      return -1; // No limits
    }

    const key = this.getKey(userId, endpointType);
    const current = await this.redisService.get(key);
    
    return config.points - (current ? parseInt(current) : 0);
  }

  async resetLimits(userId: string, endpointType: string): Promise<void> {
    const key = this.getKey(userId, endpointType);
    const blockKey = this.getBlockKey(userId, endpointType);
    
    await this.redisService.del(key);
    await this.redisService.del(blockKey);
  }
}
