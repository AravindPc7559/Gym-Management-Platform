import { type INestApplication, RequestMethod, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { API_PREFIX } from '@gym/api-contracts';
import type { AppConfig } from './config/app.config.js';

export const configureHttp = (
  app: INestApplication,
  config: ConfigService<AppConfig, true>,
): void => {
  const prefix = API_PREFIX.replace(/^\//, '');

  app.setGlobalPrefix(prefix, {
    exclude: [
      { path: 'health', method: RequestMethod.GET },
      { path: 'ready', method: RequestMethod.GET },
    ],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.enableCors({
    origin: config.get('webOrigin', { infer: true }),
    credentials: true,
  });
};
