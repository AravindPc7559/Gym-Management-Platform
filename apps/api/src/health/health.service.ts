import { Injectable } from '@nestjs/common';
import { API_VERSION, type HealthResponse } from '@gym/api-contracts';

@Injectable()
export class HealthService {
  getHealth(): HealthResponse {
    return {
      status: 'ok',
      service: 'gym-api',
      version: API_VERSION,
    };
  }
}
