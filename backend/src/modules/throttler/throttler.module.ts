import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';

@Module({
  imports: [
    ThrottlerModule.forRoot([
      {
        ttl: 60, // time to live in seconds
        limit: 10, // limit the number of requests in ttl
      },
    ]),
  ],
})
export class AppThrottlerModule {}
