export const API_VERSION = "v1" as const;
export const API_PREFIX = `/api/${API_VERSION}` as const;

export const HEALTH_PATH = "/health" as const;
export const READY_PATH = "/ready" as const;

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
