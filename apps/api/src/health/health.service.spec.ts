import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../database/prisma.service.js';
import { RedisService } from '../database/redis.service.js';
import { HealthService } from './health.service.js';

describe('HealthService', () => {
  let service: HealthService;
  let prisma: { ping: ReturnType<typeof vi.fn> };
  let redis: { ping: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    prisma = { ping: vi.fn().mockResolvedValue(true) };
    redis = { ping: vi.fn().mockResolvedValue(true) };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HealthService,
        { provide: PrismaService, useValue: prisma },
        { provide: RedisService, useValue: redis },
      ],
    }).compile();

    service = module.get(HealthService);
  });

  it('returns liveness ok', () => {
    expect(service.getHealth()).toEqual({
      status: 'ok',
      service: 'gym-api',
      version: 'v1',
    });
  });

  it('returns ready when postgres and redis are up', async () => {
    await expect(service.getReady()).resolves.toEqual({
      status: 'ok',
      service: 'gym-api',
      version: 'v1',
      checks: { postgres: 'up', redis: 'up' },
    });
  });

  it('returns degraded when redis is down', async () => {
    redis.ping.mockResolvedValue(false);

    await expect(service.getReady()).resolves.toEqual({
      status: 'degraded',
      service: 'gym-api',
      version: 'v1',
      checks: { postgres: 'up', redis: 'down' },
    });
  });
});
