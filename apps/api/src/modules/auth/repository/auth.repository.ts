import { Injectable } from '@nestjs/common';
import type { VerificationChannel } from '@prisma/client';
import { PrismaService } from '../../../database/prisma.service.js';
import type { SessionUser } from '../types/auth.types.js';

@Injectable()
export class AuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  findUserByEmailOrPhone(email?: string, phone?: string) {
    return this.prisma.user.findFirst({
      where: {
        OR: [
          ...(email ? [{ email }] : []),
          ...(phone ? [{ phone }] : []),
        ],
      },
    });
  }

  createUser(data: {
    name: string;
    email?: string;
    phone?: string;
    passwordHash: string;
  }) {
    return this.prisma.user.create({ data });
  }

  findUserByIdOrThrow(id: string) {
    return this.prisma.user.findUniqueOrThrow({ where: { id } });
  }

  getSessionUser(userId: string): Promise<SessionUser> {
    return this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        emailVerifiedAt: true,
        phoneVerifiedAt: true,
        isPlatformSuperAdmin: true,
      },
    });
  }

  createRefreshToken(data: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }) {
    return this.prisma.refreshToken.create({ data });
  }

  revokeRefreshTokenByHash(tokenHash: string) {
    return this.prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  findRefreshTokenByHash(tokenHash: string) {
    return this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });
  }

  revokeActiveRefreshTokens(userId: string) {
    return this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  revokeRefreshToken(id: string) {
    return this.prisma.refreshToken.update({
      where: { id },
      data: { revokedAt: new Date() },
    });
  }

  markRefreshTokenReplaced(id: string, replacedByTokenId: string) {
    return this.prisma.refreshToken.update({
      where: { id },
      data: {
        revokedAt: new Date(),
        replacedByTokenId,
      },
    });
  }

  issuePasswordResetToken(
    userId: string,
    tokenHash: string,
    expiresAt: Date,
  ) {
    return this.prisma.$transaction([
      this.prisma.passwordResetToken.updateMany({
        where: { userId, consumedAt: null },
        data: { consumedAt: new Date() },
      }),
      this.prisma.passwordResetToken.create({
        data: { userId, tokenHash, expiresAt },
      }),
    ]);
  }

  findPasswordResetTokenByHash(tokenHash: string) {
    return this.prisma.passwordResetToken.findUnique({
      where: { tokenHash },
    });
  }

  replacePasswordAndRevokeSessions(
    userId: string,
    passwordHash: string,
    resetTokenId: string,
  ) {
    return this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: userId },
        data: { passwordHash },
      }),
      this.prisma.passwordResetToken.update({
        where: { id: resetTokenId },
        data: { consumedAt: new Date() },
      }),
      this.prisma.refreshToken.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ]);
  }

  issueVerificationCode(
    userId: string,
    channel: VerificationChannel,
    tokenHash: string,
    expiresAt: Date,
  ) {
    return this.prisma.$transaction([
      this.prisma.verificationToken.updateMany({
        where: { userId, channel, consumedAt: null },
        data: { consumedAt: new Date() },
      }),
      this.prisma.verificationToken.create({
        data: { userId, channel, tokenHash, expiresAt },
      }),
    ]);
  }

  findActiveVerificationToken(
    userId: string,
    channel: VerificationChannel,
    tokenHash: string,
  ) {
    return this.prisma.verificationToken.findFirst({
      where: {
        userId,
        channel,
        tokenHash,
        consumedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  confirmVerification(
    userId: string,
    tokenId: string,
    channel: VerificationChannel,
  ) {
    return this.prisma.$transaction([
      this.prisma.verificationToken.update({
        where: { id: tokenId },
        data: { consumedAt: new Date() },
      }),
      this.prisma.user.update({
        where: { id: userId },
        data:
          channel === 'email'
            ? { emailVerifiedAt: new Date() }
            : { phoneVerifiedAt: new Date() },
      }),
    ]);
  }
}
