import { Module } from '@nestjs/common';
import { UserFeaturesService } from './user-features.service';
import { AIFeaturesService } from './ai-features.service';
import { RedisModule } from '../redis/redis.module';

@Module({
  imports: [RedisModule],
  providers: [UserFeaturesService, AIFeaturesService],
  exports: [UserFeaturesService, AIFeaturesService],
})
export class FeaturesModule {} 