export type AppConfig = {
  nodeEnv: string;
  port: number;
  webOrigin: string[];
  databaseUrl: string;
  redisUrl: string;
  jwtAccessSecret: string;
  jwtAccessTtl: string;
  jwtRefreshTtlDays: number;
};

const DEFAULT_JWT_ACCESS_SECRET = "dev-only-change-me";

const appConfig = (): AppConfig => {
  const nodeEnv = process.env.NODE_ENV ?? "development";
  const jwtAccessSecret =
    process.env.JWT_ACCESS_SECRET ?? DEFAULT_JWT_ACCESS_SECRET;

  if (nodeEnv === "production" && jwtAccessSecret === DEFAULT_JWT_ACCESS_SECRET) {
    throw new Error("JWT_ACCESS_SECRET must be set in production");
  }

  return {
    nodeEnv,
    port: Number(process.env.PORT ?? 3001),
    webOrigin: (process.env.WEB_ORIGIN ?? "http://localhost:3000")
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean),
    databaseUrl:
      process.env.DATABASE_URL ??
      "postgresql://postgres:postgres@localhost:5432/gym?schema=public",
    redisUrl: process.env.REDIS_URL ?? "redis://localhost:6379",
    jwtAccessSecret,
    jwtAccessTtl: process.env.JWT_ACCESS_TTL ?? "15m",
    jwtRefreshTtlDays: Number(process.env.JWT_REFRESH_TTL_DAYS ?? 14),
  };
};

export default appConfig;
