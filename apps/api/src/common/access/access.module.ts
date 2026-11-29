import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AuthModule } from '../../modules/auth/auth.module.js';
import { AccessController } from './controller/access.controller.js';
import { AccessGuard } from './guards/access.guard.js';
import { AppGuard } from './guards/app.guard.js';
import { AccessRepository } from './repository/access.repository.js';
import { AccessService } from './service/access.service.js';

@Module({
  imports: [AuthModule],
  controllers: [AccessController],
  providers: [
    AccessService,
    AccessRepository,
    AccessGuard,
    AppGuard,
    {
      provide: APP_GUARD,
      useClass: AppGuard,
    },
  ],
  exports: [AccessService],
})
export class AccessModule {}
