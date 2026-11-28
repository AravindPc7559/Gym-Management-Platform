import { Injectable } from '@nestjs/common';
import {
  API_VERSION,
  type HealthResponse,
  type ReadyResponse,
} from '@gym/api-contracts';
import { PrismaService } from '../database/prisma.service.js';
import { RedisService } from '../database/redis.service.js';

@Injectable()
export class HealthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  getHealth(): HealthResponse {
    return {
      status: 'ok',
      service: 'gym-api',
      version: API_VERSION,
    };
  }

  async getReady(): Promise<ReadyResponse> {
    const [postgresUp, redisUp] = await Promise.all([
      this.prisma.ping(),
      this.redis.ping(),
    ]);

    return {
      status: postgresUp && redisUp ? 'ok' : 'degraded',
      service: 'gym-api',
      version: API_VERSION,
      checks: {
        postgres: postgresUp ? 'up' : 'down',
        redis: redisUp ? 'up' : 'down',
      },
    };
  }
}
