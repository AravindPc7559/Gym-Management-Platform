import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { hash, verify } from 'argon2';
import type { AppConfig } from '../../../config/app.config.js';
import {
  ACCOUNT_EXISTS,
  EMAIL_OR_PHONE_REQUIRED,
  INVALID_CREDENTIALS,
  INVALID_RESET_TOKEN,
  INVALID_VERIFICATION_CODE,
  NO_EMAIL_ON_ACCOUNT,
  NO_PHONE_ON_ACCOUNT,
  PASSWORD_RESET_TTL_MS,
  VERIFICATION_TTL_MS,
} from '../constants/auth.constants.js';
import type {
  ConfirmVerificationDto,
  ForgotPasswordDto,
  LoginDto,
  RequestVerificationDto,
  ResetPasswordDto,
  SignupDto,
} from '../dto/index.js';
import { AuthRepository } from '../repository/auth.repository.js';
import type {
  AuthTokens,
  IssuedSession,
  JwtAccessPayload,
  SessionUser,
  SignupResult,
} from '../types/auth.types.js';
import {
  hashSecret,
  newPasswordResetToken,
  newRefreshToken,
  newVerificationCode,
} from '../utils/crypto-tokens.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly jwt: JwtService,
    private readonly config: ConfigService<AppConfig, true>,
  ) {}

  async signup(dto: SignupDto): Promise<SignupResult> {
    const email = dto.email?.trim().toLowerCase();
    const phone = dto.phone?.trim();
    if (!email && !phone) {
      throw new BadRequestException(EMAIL_OR_PHONE_REQUIRED);
    }

    const existing = await this.authRepository.findUserByEmailOrPhone(
      email,
      phone,
    );
    if (existing) {
      throw new ConflictException(ACCOUNT_EXISTS);
    }

    const user = await this.authRepository.createUser({
      name: dto.name.trim(),
      email,
      phone,
      passwordHash: await hash(dto.password),
    });

    const tokens = this.toPublicTokens(
      await this.issueSession(user.id, user.isPlatformSuperAdmin),
    );
    const verification: SignupResult['verification'] = {};

    if (email) {
      verification.email = await this.issueVerificationCode(user.id, 'email');
    }
    if (phone) {
      verification.phone = await this.issueVerificationCode(user.id, 'phone');
    }

    return {
      ...tokens,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
      },
      ...(this.exposeSecrets() && Object.keys(verification).length > 0
        ? { verification }
        : {}),
    };
  }

  async login(dto: LoginDto): Promise<AuthTokens> {
    const email = dto.email?.trim().toLowerCase();
    const phone = dto.phone?.trim();
    if (!email && !phone) {
      throw new BadRequestException(EMAIL_OR_PHONE_REQUIRED);
    }

    const user = await this.authRepository.findUserByEmailOrPhone(email, phone);

    if (!user?.passwordHash) {
      throw new UnauthorizedException(INVALID_CREDENTIALS);
    }

    const valid = await verify(user.passwordHash, dto.password);
    if (!valid) {
      throw new UnauthorizedException(INVALID_CREDENTIALS);
    }

    return this.toPublicTokens(
      await this.issueSession(user.id, user.isPlatformSuperAdmin),
    );
  }

  async logout(refreshToken: string): Promise<void> {
    await this.authRepository.revokeRefreshTokenByHash(hashSecret(refreshToken));
  }

  async refresh(refreshToken: string): Promise<AuthTokens> {
    const stored = await this.authRepository.findRefreshTokenByHash(
      hashSecret(refreshToken),
    );

    if (!stored) {
      throw new UnauthorizedException(INVALID_CREDENTIALS);
    }

    if (stored.revokedAt) {
      await this.authRepository.revokeActiveRefreshTokens(stored.userId);
      throw new UnauthorizedException(INVALID_CREDENTIALS);
    }

    if (stored.expiresAt.getTime() <= Date.now()) {
      await this.authRepository.revokeRefreshToken(stored.id);
      throw new UnauthorizedException(INVALID_CREDENTIALS);
    }

    const next = await this.issueSession(
      stored.user.id,
      stored.user.isPlatformSuperAdmin,
    );

    await this.authRepository.markRefreshTokenReplaced(
      stored.id,
      next.refreshTokenId,
    );

    return this.toPublicTokens(next);
  }

  async forgotPassword(
    dto: ForgotPasswordDto,
  ): Promise<{ ok: true; resetToken?: string }> {
    const email = dto.email?.trim().toLowerCase();
    const phone = dto.phone?.trim();
    if (!email && !phone) {
      throw new BadRequestException(EMAIL_OR_PHONE_REQUIRED);
    }

    const user = await this.authRepository.findUserByEmailOrPhone(email, phone);

    if (!user) {
      return { ok: true };
    }

    const token = newPasswordResetToken();
    await this.authRepository.issuePasswordResetToken(
      user.id,
      hashSecret(token),
      new Date(Date.now() + PASSWORD_RESET_TTL_MS),
    );

    return this.exposeSecrets() ? { ok: true, resetToken: token } : { ok: true };
  }

  async resetPassword(dto: ResetPasswordDto): Promise<void> {
    const stored = await this.authRepository.findPasswordResetTokenByHash(
      hashSecret(dto.token),
    );

    if (
      !stored ||
      stored.consumedAt ||
      stored.expiresAt.getTime() <= Date.now()
    ) {
      throw new UnauthorizedException(INVALID_RESET_TOKEN);
    }

    await this.authRepository.replacePasswordAndRevokeSessions(
      stored.userId,
      await hash(dto.password),
      stored.id,
    );
  }

  async requestVerification(
    userId: string,
    dto: RequestVerificationDto,
  ): Promise<{ ok: true; code?: string }> {
    const user = await this.authRepository.findUserByIdOrThrow(userId);

    if (dto.channel === 'email' && !user.email) {
      throw new BadRequestException(NO_EMAIL_ON_ACCOUNT);
    }
    if (dto.channel === 'phone' && !user.phone) {
      throw new BadRequestException(NO_PHONE_ON_ACCOUNT);
    }

    const code = await this.issueVerificationCode(userId, dto.channel);
    return this.exposeSecrets() ? { ok: true, code } : { ok: true };
  }

  async confirmVerification(
    userId: string,
    dto: ConfirmVerificationDto,
  ): Promise<void> {
    const stored = await this.authRepository.findActiveVerificationToken(
      userId,
      dto.channel,
      hashSecret(`${userId}:${dto.channel}:${dto.code}`),
    );

    if (!stored) {
      throw new UnauthorizedException(INVALID_VERIFICATION_CODE);
    }

    await this.authRepository.confirmVerification(
      userId,
      stored.id,
      dto.channel,
    );
  }

  getSession(userId: string): Promise<SessionUser> {
    return this.authRepository.getSessionUser(userId);
  }

  private async issueSession(
    userId: string,
    isPlatformSuperAdmin: boolean,
  ): Promise<IssuedSession> {
    const expiresIn = this.config.get('jwtAccessTtl', { infer: true });
    const accessToken = await this.jwt.signAsync({
      sub: userId,
      isPlatformSuperAdmin,
    } satisfies JwtAccessPayload);

    const refreshToken = newRefreshToken();
    const days = this.config.get('jwtRefreshTtlDays', { infer: true });
    const stored = await this.authRepository.createRefreshToken({
      userId,
      tokenHash: hashSecret(refreshToken),
      expiresAt: new Date(Date.now() + days * 24 * 60 * 60 * 1000),
    });

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn,
      refreshTokenId: stored.id,
    };
  }

  private async issueVerificationCode(
    userId: string,
    channel: 'email' | 'phone',
  ): Promise<string> {
    const code = newVerificationCode();
    await this.authRepository.issueVerificationCode(
      userId,
      channel,
      hashSecret(`${userId}:${channel}:${code}`),
      new Date(Date.now() + VERIFICATION_TTL_MS),
    );
    return code;
  }

  private toPublicTokens(session: IssuedSession): AuthTokens {
    return {
      accessToken: session.accessToken,
      refreshToken: session.refreshToken,
      tokenType: session.tokenType,
      expiresIn: session.expiresIn,
    };
  }

  private exposeSecrets(): boolean {
    return this.config.get('nodeEnv', { infer: true }) !== 'production';
  }
}
