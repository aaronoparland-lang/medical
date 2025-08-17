// src/modules/auth/auth.module.ts
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './jwt.strategy';
import { SecurityService } from './security.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { RbacService } from './services/rbac.service';
import { IpAccessControlService } from './services/ip-access-control.service';
import { SessionTrackingService } from './services/session-tracking.service';
import { SecurityAuditService } from './services/security-audit.service';
import { RoleLimitingService } from './services/role-limiting.service';
import { RefreshTokenService } from './refresh-token.service';
import { TokenBlacklistService } from './token-blacklist.service';
import { UsersModule } from '../users/users.module';

// Import entities
import { User } from '../../entities/user.entity';
import {
  UserSession,
  SecurityEvent,
  UserSecuritySettings,
} from '../../entities/security.entity';

@Module({
  imports: [
    ConfigModule,
    // Import TypeORM features for ALL entities used in this module
    TypeOrmModule.forFeature([
      User,
      UserSession,
      SecurityEvent,
      UserSecuritySettings, // Add the missing entity
    ]),

    // Import PassportModule
    PassportModule.register({ defaultStrategy: 'jwt' }),

    // Import UsersModule to provide UsersService
    UsersModule,

    // Configure JWT Module
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: configService.get<string>('JWT_EXPIRES_IN', '1d'),
        },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtStrategy,
    SecurityService,
    RefreshTokenService,
    TokenBlacklistService,
    RbacService,
    IpAccessControlService,
    SessionTrackingService,
    SecurityAuditService,
    RoleLimitingService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
  exports: [AuthService, JwtModule, PassportModule],
})
export class AuthModule {}
