import { createHash, randomBytes, randomInt } from 'node:crypto';

export const hashSecret = (value: string): string =>
  createHash('sha256').update(value).digest('hex');

export const newRefreshToken = (): string => randomBytes(32).toString('base64url');

export const newPasswordResetToken = (): string =>
  randomBytes(32).toString('base64url');

export const newVerificationCode = (): string =>
  randomInt(0, 1_000_000).toString().padStart(6, '0');
