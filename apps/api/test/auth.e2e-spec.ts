import { ConfigService } from '@nestjs/config';
import { type INestApplication } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { AUTH_PATH } from '@gym/api-contracts';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import type { AppConfig } from '../src/config/app.config.js';
import { configureHttp } from '../src/configure-http.js';
import { PrismaService } from '../src/database/prisma.service.js';

describe('Auth (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const email = `auth-${Date.now()}@gym.local`;
  const password = 'password12';
  const createdEmails = [email];

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    const config = app.get(ConfigService<AppConfig, true>);
    configureHttp(app, config);
    await app.init();
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: { email: { in: createdEmails } },
    });
    await app.close();
  });

  it('rejects unauthenticated session reads', async () => {
    await request(app.getHttpServer()).get(`${AUTH_PATH}/me`).expect(401);
  });

  it('signs up, reads the session, refreshes, and logs out', async () => {
    const signup = await request(app.getHttpServer())
      .post(`${AUTH_PATH}/signup`)
      .send({ name: 'Auth Tester', email, password })
      .expect(201);

    expect(signup.body.accessToken).toEqual(expect.any(String));
    expect(signup.body.refreshToken).toEqual(expect.any(String));
    expect(signup.body.verification.email).toMatch(/^\d{6}$/);

    const me = await request(app.getHttpServer())
      .get(`${AUTH_PATH}/me`)
      .set('Authorization', `Bearer ${signup.body.accessToken}`)
      .expect(200);

    expect(me.body.email).toBe(email);
    expect(me.body.emailVerifiedAt).toBeNull();

    await request(app.getHttpServer())
      .post(`${AUTH_PATH}/verify/confirm`)
      .set('Authorization', `Bearer ${signup.body.accessToken}`)
      .send({ channel: 'email', code: signup.body.verification.email })
      .expect(204);

    const verified = await request(app.getHttpServer())
      .get(`${AUTH_PATH}/me`)
      .set('Authorization', `Bearer ${signup.body.accessToken}`)
      .expect(200);
    expect(verified.body.emailVerifiedAt).toEqual(expect.any(String));

    const login = await request(app.getHttpServer())
      .post(`${AUTH_PATH}/login`)
      .send({ email, password })
      .expect(200);

    const refreshed = await request(app.getHttpServer())
      .post(`${AUTH_PATH}/refresh`)
      .send({ refreshToken: login.body.refreshToken })
      .expect(200);

    await request(app.getHttpServer())
      .post(`${AUTH_PATH}/refresh`)
      .send({ refreshToken: login.body.refreshToken })
      .expect(401);

    await request(app.getHttpServer())
      .post(`${AUTH_PATH}/logout`)
      .send({ refreshToken: refreshed.body.refreshToken })
      .expect(204);
  });

  it('resets a password and revokes existing sessions', async () => {
    const resetEmail = `reset-${Date.now()}@gym.local`;
    createdEmails.push(resetEmail);

    const signup = await request(app.getHttpServer())
      .post(`${AUTH_PATH}/signup`)
      .send({ name: 'Reset Tester', email: resetEmail, password })
      .expect(201);

    const forgot = await request(app.getHttpServer())
      .post(`${AUTH_PATH}/password/forgot`)
      .send({ email: resetEmail })
      .expect(200);

    expect(forgot.body.resetToken).toEqual(expect.any(String));

    await request(app.getHttpServer())
      .post(`${AUTH_PATH}/password/reset`)
      .send({ token: forgot.body.resetToken, password: 'newpassword1' })
      .expect(204);

    await request(app.getHttpServer())
      .post(`${AUTH_PATH}/refresh`)
      .send({ refreshToken: signup.body.refreshToken })
      .expect(401);

    await request(app.getHttpServer())
      .post(`${AUTH_PATH}/login`)
      .send({ email: resetEmail, password: 'newpassword1' })
      .expect(200);
  });
});
