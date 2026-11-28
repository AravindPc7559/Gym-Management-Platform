import {
  hashSecret,
  newPasswordResetToken,
  newRefreshToken,
  newVerificationCode,
} from './crypto-tokens.js';

describe('crypto-tokens', () => {
  it('hashes secrets with sha-256 hex', () => {
    expect(hashSecret('plain')).toHaveLength(64);
    expect(hashSecret('plain')).toBe(hashSecret('plain'));
    expect(hashSecret('plain')).not.toBe(hashSecret('other'));
  });

  it('creates opaque refresh and reset tokens', () => {
    expect(newRefreshToken()).toHaveLength(43);
    expect(newPasswordResetToken()).toHaveLength(43);
    expect(newRefreshToken()).not.toBe(newRefreshToken());
  });

  it('creates a 6-digit verification code', () => {
    expect(newVerificationCode()).toMatch(/^\d{6}$/);
  });
});
