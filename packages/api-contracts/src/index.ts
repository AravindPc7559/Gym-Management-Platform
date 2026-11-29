export const API_VERSION = "v1" as const;
export const API_PREFIX = `/api/${API_VERSION}` as const;

export const HEALTH_PATH = "/health" as const;
export const READY_PATH = "/ready" as const;
export const AUTH_PATH = `${API_PREFIX}/auth` as const;
export const ACCESS_PATH = `${API_PREFIX}/access` as const;

/** Active gym company for this request. Required for organisation-owned data. */
export const ORGANISATION_ID_HEADER = "x-organisation-id" as const;

/** Active branch when the action is branch-scoped. */
export const BRANCH_ID_HEADER = "x-branch-id" as const;

export type RequestContext = {
  /** Set by auth (ARA-70). Never accepted from a client header. */
  userId: string | null;
  organisationId: string | null;
  branchId: string | null;
  isPlatformSuperAdmin: boolean;
};

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
  tokenType: "Bearer";
  expiresIn: string;
};

export type AccessContextResponse = {
  userId: string;
  organisationId: string;
  membershipId: string;
  role: "gym_owner" | "gym_admin" | "trainer" | "member";
  branchId: string | null;
  allowedBranchIds: string[];
  isPlatformSuperAdmin: boolean;
};

export type AuthSessionUser = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  emailVerifiedAt: string | null;
  phoneVerifiedAt: string | null;
  isPlatformSuperAdmin: boolean;
};

export type HealthCheckStatus = "up" | "down";

export type HealthResponse = {
  status: "ok";
  service: "gym-api";
  version: typeof API_VERSION;
};

export type ReadyResponse = {
  status: "ok" | "degraded";
  service: "gym-api";
  version: typeof API_VERSION;
  checks: {
    postgres: HealthCheckStatus;
    redis: HealthCheckStatus;
  };
};
