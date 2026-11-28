import { ConfigService } from '@nestjs/config';
import { type INestApplication } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { AUTH_PATH } from '@gym/api-contracts';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import type { AppConfig } from '../src/config/app.config.js';
import { configureHttp } from '../src/configure-http.js';

describe('API (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    const config = app.get(ConfigService<AppConfig, true>);
    configureHttp(app, config);
    await app.init();
  });

  it('/health (GET)', () => {
    return request(app.getHttpServer()).get('/health').expect(200).expect({
      status: 'ok',
      service: 'gym-api',
      version: 'v1',
    });
  });

  it('requires a session for /api/v1/auth/me', () => {
    return request(app.getHttpServer()).get(`${AUTH_PATH}/me`).expect(401);
  });

  afterEach(async () => {
    await app.close();
  });
});

