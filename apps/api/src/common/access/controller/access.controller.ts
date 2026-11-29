import { Controller, Get } from '@nestjs/common';
import { CurrentAccess } from '../decorators/current-access.decorator.js';
import { Roles } from '../decorators/roles.decorator.js';
import type { AccessContext } from '../types/access.types.js';

@Controller('access')
export class AccessController {
  @Get('context')
  context(@CurrentAccess() access: AccessContext) {
    return {
      userId: access.userId,
      organisationId: access.organisationId,
      membershipId: access.membershipId,
      role: access.role,
      branchId: access.branchId,
      allowedBranchIds: access.allowedBranchIds,
      isPlatformSuperAdmin: access.isPlatformSuperAdmin,
    };
  }

  @Roles('gym_owner')
  @Get('owner')
  owner(@CurrentAccess() access: AccessContext) {
    return { ok: true, role: access.role };
  }
}
