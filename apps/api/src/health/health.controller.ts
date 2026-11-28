import { Controller, Get, HttpStatus, Res } from '@nestjs/common';
import type { HealthResponse, ReadyResponse } from '@gym/api-contracts';
import { SkipThrottle } from '@nestjs/throttler';
import type { Response } from 'express';
import { Public } from '../common/decorators/public.decorator.js';
import { HealthService } from './health.service.js';

@SkipThrottle()
@Controller()
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Public()
  @Get('health')
  getHealth(): HealthResponse {
    return this.healthService.getHealth();
  }

  @Public()
  @Get('ready')
  async getReady(
    @Res({ passthrough: true }) response: Response,
  ): Promise<ReadyResponse> {
    const body = await this.healthService.getReady();
    response.status(
      body.status === 'ok' ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE,
    );
    return body;
  }
}
