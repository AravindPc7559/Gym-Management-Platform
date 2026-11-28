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
  databaseUrl:
    process.env.DATABASE_URL ??
    'postgresql://postgres:postgres@localhost:5432/gym?schema=public',
  redisUrl: process.env.REDIS_URL ?? 'redis://localhost:6379',
});

export default appConfig;
