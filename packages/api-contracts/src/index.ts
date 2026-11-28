export const API_VERSION = "v1" as const;
export const API_PREFIX = `/api/${API_VERSION}` as const;

export const HEALTH_PATH = "/health" as const;

export type HealthResponse = {
  status: "ok";
  service: "gym-api";
  version: typeof API_VERSION;
};
