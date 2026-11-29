import { Module } from '@nestjs/common';
import { AccessModule } from './common/access/access.module.js';
import { CommonModule } from './common/common.module.js';
import { AppConfigModule } from './config/config.module.js';
import { DatabaseModule } from './database/prisma.module.js';
import { RedisModule } from './database/redis.module.js';
import { HealthModule } from './health/health.module.js';
import { IntegrationsModule } from './integrations/integrations.module.js';
import { JobsModule } from './jobs/jobs.module.js';
import { AttendanceModule } from './modules/attendance/attendance.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { BranchesModule } from './modules/branches/branches.module.js';
import { MembersModule } from './modules/members/members.module.js';
import { MembershipsModule } from './modules/memberships/memberships.module.js';
import { NotificationsModule } from './modules/notifications/notifications.module.js';
import { NutritionModule } from './modules/nutrition/nutrition.module.js';
import { OrganisationsModule } from './modules/organisations/organisations.module.js';
import { PaymentsModule } from './modules/payments/payments.module.js';
import { ProgressModule } from './modules/progress/progress.module.js';
import { ReportsModule } from './modules/reports/reports.module.js';
import { TrainersModule } from './modules/trainers/trainers.module.js';
import { UsersModule } from './modules/users/users.module.js';
import { WorkoutsModule } from './modules/workouts/workouts.module.js';

@Module({
  imports: [
    AppConfigModule,
    CommonModule,
    DatabaseModule,
    RedisModule,
    HealthModule,
    AuthModule,
    AccessModule,
    UsersModule,
    OrganisationsModule,
    BranchesModule,
    MembersModule,
    TrainersModule,
    MembershipsModule,
    PaymentsModule,
    AttendanceModule,
    WorkoutsModule,
    NutritionModule,
    ProgressModule,
    NotificationsModule,
    ReportsModule,
    JobsModule,
    IntegrationsModule,
  ],
})
export class AppModule {}
