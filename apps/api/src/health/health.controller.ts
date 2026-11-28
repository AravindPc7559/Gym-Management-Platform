import { Controller, Get } from '@nestjs/common';
import type { HealthResponse } from '@gym/api-contracts';
import { Public } from '../common/decorators/public.decorator.js';
import { HealthService } from './health.service.js';

@Controller()
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Public()
  @Get('health')
  getHealth(): HealthResponse {
    return this.healthService.getHealth();
  }
}
