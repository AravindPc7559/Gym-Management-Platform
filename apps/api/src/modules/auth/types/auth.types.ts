export type JwtAccessPayload = {
  sub: string;
  isPlatformSuperAdmin: boolean;
};

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
  expiresIn: string;
};

export type IssuedSession = AuthTokens & {
  refreshTokenId: string;
};

export type SignupResult = AuthTokens & {
  user: {
    id: string;
    name: string;
    email: string | null;
    phone: string | null;
  };
  verification?: {
    email?: string;
    phone?: string;
  };
};

export type SessionUser = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  emailVerifiedAt: Date | null;
  phoneVerifiedAt: Date | null;
  isPlatformSuperAdmin: boolean;
};
