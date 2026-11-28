export const INVALID_CREDENTIALS = 'Invalid credentials';
export const INVALID_RESET_TOKEN = 'Invalid or expired reset token';
export const INVALID_VERIFICATION_CODE = 'Invalid or expired verification code';
export const AUTHENTICATION_REQUIRED = 'Authentication required';
export const INVALID_OR_EXPIRED_TOKEN = 'Invalid or expired token';
export const EMAIL_OR_PHONE_REQUIRED = 'Provide an email or phone number';
export const ACCOUNT_EXISTS = 'An account with those details already exists';
export const NO_EMAIL_ON_ACCOUNT = 'No email on this account';
export const NO_PHONE_ON_ACCOUNT = 'No phone on this account';

export const VERIFICATION_TTL_MS = 10 * 60 * 1000;
export const PASSWORD_RESET_TTL_MS = 30 * 60 * 1000;

export const AUTH_THROTTLE = {
  signup: { default: { limit: 5, ttl: 60_000 } },
  login: { default: { limit: 5, ttl: 60_000 } },
  refresh: { default: { limit: 10, ttl: 60_000 } },
  forgotPassword: { default: { limit: 3, ttl: 60_000 } },
} as const;
