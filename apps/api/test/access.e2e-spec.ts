import { ConfigService } from '@nestjs/config';
import { type INestApplication } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import {
  ACCESS_PATH,
  AUTH_PATH,
  BRANCH_ID_HEADER,
  ORGANISATION_ID_HEADER,
} from '@gym/api-contracts';
import { hash } from 'argon2';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import type { AppConfig } from '../src/config/app.config.js';
import { configureHttp } from '../src/configure-http.js';
import { PrismaService } from '../src/database/prisma.service.js';

describe('Access (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let ironTempleId: string;
  let peakFitId: string;
  let koramangalaId: string;
  let whitefieldId: string;
  let ownerToken: string;
  const memberEmail = `access-member-${Date.now()}@gym.local`;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    const config = app.get(ConfigService<AppConfig, true>);
    configureHttp(app, config);
    await app.init();
    prisma = app.get(PrismaService);

    const ironTemple = await prisma.organisation.findUniqueOrThrow({
      where: { slug: 'iron-temple' },
    });
    const peakFit = await prisma.organisation.findUniqueOrThrow({
      where: { slug: 'peak-fit' },
    });
    const koramangala = await prisma.branch.findUniqueOrThrow({
      where: {
        organisationId_slug: {
          organisationId: ironTemple.id,
          slug: 'koramangala',
        },
      },
    });
    const whitefield = await prisma.branch.findUniqueOrThrow({
      where: {
        organisationId_slug: {
          organisationId: peakFit.id,
          slug: 'whitefield',
        },
      },
    });
    ironTempleId = ironTemple.id;
    peakFitId = peakFit.id;
    koramangalaId = koramangala.id;
    whitefieldId = whitefield.id;

    const login = await request(app.getHttpServer())
      .post(`${AUTH_PATH}/login`)
      .send({ email: 'seed@gym.local', password: 'SeedPassw0rd!' })
      .expect(200);
    ownerToken = login.body.accessToken as string;

    const member = await prisma.user.create({
      data: {
        email: memberEmail,
        name: 'Gym A Member',
        passwordHash: await hash('password12'),
      },
    });
    await prisma.organisationMembership.create({
      data: {
        userId: member.id,
        organisationId: ironTempleId,
        role: 'member',
        homeBranchId: koramangalaId,
      },
    });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email: memberEmail } });
    await app.close();
  });

  const accessHeaders = (
    token: string,
    organisationId: string,
    branchId?: string,
  ) => {
    const headers: Record<string, string> = {
      Authorization: `Bearer ${token}`,
      [ORGANISATION_ID_HEADER]: organisationId,
    };
    if (branchId) {
      headers[BRANCH_ID_HEADER] = branchId;
    }
    return headers;
  };

  it('rejects unauthenticated tenant reads', async () => {
    await request(app.getHttpServer()).get(`${ACCESS_PATH}/context`).expect(401);
  });

  it('requires organisation context on tenant routes', async () => {
    await request(app.getHttpServer())
      .get(`${ACCESS_PATH}/context`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .expect(403);
  });

  it('returns the owner membership for iron-temple', async () => {
    const response = await request(app.getHttpServer())
      .get(`${ACCESS_PATH}/context`)
      .set(accessHeaders(ownerToken, ironTempleId, koramangalaId))
      .expect(200);

    expect(response.body.role).toBe('gym_owner');
    expect(response.body.organisationId).toBe(ironTempleId);
    expect(response.body.allowedBranchIds).toContain(koramangalaId);
    expect(response.body.allowedBranchIds).not.toContain(whitefieldId);
  });

  it('uses the peak-fit trainer membership for the same user', async () => {
    const response = await request(app.getHttpServer())
      .get(`${ACCESS_PATH}/context`)
      .set(accessHeaders(ownerToken, peakFitId, whitefieldId))
      .expect(200);

    expect(response.body.role).toBe('trainer');
    expect(response.body.allowedBranchIds).toEqual([whitefieldId]);
  });

  it('does not allow a gym A caller to use a gym B organisation id', async () => {
    const login = await request(app.getHttpServer())
      .post(`${AUTH_PATH}/login`)
      .send({ email: memberEmail, password: 'password12' })
      .expect(200);

    await request(app.getHttpServer())
      .get(`${ACCESS_PATH}/context`)
      .set(accessHeaders(login.body.accessToken as string, peakFitId))
      .expect(403);

    await request(app.getHttpServer())
      .get(`${ACCESS_PATH}/owner`)
      .set(accessHeaders(login.body.accessToken as string, ironTempleId))
      .expect(403);
  });

  it('rejects a branch that belongs to another organisation', async () => {
    await request(app.getHttpServer())
      .get(`${ACCESS_PATH}/context`)
      .set(accessHeaders(ownerToken, peakFitId, koramangalaId))
      .expect(403);
  });

  it('rejects owner-only routes for a trainer membership', async () => {
    await request(app.getHttpServer())
      .get(`${ACCESS_PATH}/owner`)
      .set(accessHeaders(ownerToken, peakFitId, whitefieldId))
      .expect(403);

    await request(app.getHttpServer())
      .get(`${ACCESS_PATH}/owner`)
      .set(accessHeaders(ownerToken, ironTempleId))
      .expect(200);
  });
});
