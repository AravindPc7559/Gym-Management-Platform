import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { hash } from 'argon2';
import { PrismaService } from '../../../database/prisma.service.js';
import { AuthRepository } from '../repository/auth.repository.js';
import { hashSecret } from '../utils/crypto-tokens.js';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  let service: AuthService;
  const prisma = {
    user: {
      findFirst: vi.fn(),
      findUniqueOrThrow: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    refreshToken: {
      create: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
    },
    verificationToken: {
      create: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
    },
    passwordResetToken: {
      create: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
    },
    $transaction: vi.fn(async (ops: Promise<unknown>[]) => Promise.all(ops)),
  };
  const jwt = {
    signAsync: vi.fn().mockResolvedValue('access.jwt'),
  };
  const config = {
    get: vi.fn((key: string) => {
      if (key === 'jwtAccessTtl') {
        return '15m';
      }
      if (key === 'jwtRefreshTtlDays') {
        return 14;
      }
      if (key === 'nodeEnv') {
        return 'test';
      }
      return undefined;
    }),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    prisma.$transaction.mockImplementation(async (ops: Promise<unknown>[]) =>
      Promise.all(ops),
    );
    jwt.signAsync.mockResolvedValue('access.jwt');
    prisma.refreshToken.create.mockResolvedValue({ id: 'rt-new' });
    prisma.verificationToken.updateMany.mockResolvedValue({ count: 0 });
    prisma.verificationToken.create.mockResolvedValue({ id: 'vt-1' });
    prisma.passwordResetToken.updateMany.mockResolvedValue({ count: 0 });
    prisma.passwordResetToken.create.mockResolvedValue({ id: 'prt-1' });

    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        AuthRepository,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwt },
        { provide: ConfigService, useValue: config },
      ],
    }).compile();

    service = module.get(AuthService);
  });

  it('rejects duplicate signup', async () => {
    prisma.user.findFirst.mockResolvedValue({ id: 'u1' });

    await expect(
      service.signup({
        name: 'Ada',
        email: 'ada@gym.local',
        password: 'password12',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('issues tokens on login with a valid password', async () => {
    const passwordHash = await hash('password12');
    prisma.user.findFirst.mockResolvedValue({
      id: 'u1',
      passwordHash,
      isPlatformSuperAdmin: false,
    });

    const tokens = await service.login({
      email: 'ada@gym.local',
      password: 'password12',
    });

    expect(tokens.accessToken).toBe('access.jwt');
    expect(tokens.refreshToken).toHaveLength(43);
    expect(prisma.refreshToken.create).toHaveBeenCalledOnce();
  });

  it('rejects a reused refresh token and revokes the family', async () => {
    prisma.refreshToken.findUnique.mockResolvedValue({
      id: 'rt-old',
      userId: 'u1',
      revokedAt: new Date(),
      expiresAt: new Date(Date.now() + 60_000),
      user: { id: 'u1', isPlatformSuperAdmin: false },
    });
    prisma.refreshToken.updateMany.mockResolvedValue({ count: 2 });

    await expect(
      service.refresh('stolen-refresh-token-value'),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(prisma.refreshToken.updateMany).toHaveBeenCalledWith({
      where: { userId: 'u1', revokedAt: null },
      data: { revokedAt: expect.any(Date) },
    });
  });

  it('rotates a valid refresh token', async () => {
    prisma.refreshToken.findUnique.mockResolvedValue({
      id: 'rt-old',
      userId: 'u1',
      revokedAt: null,
      expiresAt: new Date(Date.now() + 60_000),
      user: { id: 'u1', isPlatformSuperAdmin: false },
    });
    prisma.refreshToken.update.mockResolvedValue({ id: 'rt-old' });

    const tokens = await service.refresh('current-refresh-token-value');

    expect(tokens.accessToken).toBe('access.jwt');
    expect(prisma.refreshToken.update).toHaveBeenCalledWith({
      where: { id: 'rt-old' },
      data: {
        revokedAt: expect.any(Date),
        replacedByTokenId: 'rt-new',
      },
    });
  });

  it('hashes stored secrets rather than persisting plaintext', async () => {
    prisma.user.findFirst.mockResolvedValue(null);
    prisma.user.create.mockResolvedValue({
      id: 'u1',
      name: 'Ada',
      email: 'ada@gym.local',
      phone: null,
      isPlatformSuperAdmin: false,
    });

    const result = await service.signup({
      name: 'Ada',
      email: 'ada@gym.local',
      password: 'password12',
    });

    const createUser = prisma.user.create.mock.calls[0]?.[0] as {
      data: { passwordHash: string };
    };
    expect(createUser.data.passwordHash).not.toBe('password12');
    expect(createUser.data.passwordHash.startsWith('$argon2')).toBe(true);

    const createRefresh = prisma.refreshToken.create.mock.calls[0]?.[0] as {
      data: { tokenHash: string };
    };
    expect(createRefresh.data.tokenHash).toBe(hashSecret(result.refreshToken));
    expect(result.verification?.email).toMatch(/^\d{6}$/);
  });
});
