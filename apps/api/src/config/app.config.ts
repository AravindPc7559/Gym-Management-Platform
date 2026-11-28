export type AppConfig = {
  nodeEnv: string;
  port: number;
  webOrigin: string[];
  databaseUrl: string;
  redisUrl: string;
};

const appConfig = (): AppConfig => ({
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 3001),
  webOrigin: (process.env.WEB_ORIGIN ?? 'http://localhost:3000')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  databaseUrl: process.env.DATABASE_URL ?? '',
  redisUrl: process.env.REDIS_URL ?? '',
});

export default appConfig;
