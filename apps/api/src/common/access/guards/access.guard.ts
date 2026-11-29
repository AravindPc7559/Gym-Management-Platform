import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { OrganisationRole } from '@gym/types';
import { AUTHENTICATION_REQUIRED } from '../../../modules/auth/constants/auth.constants.js';
import { IS_PUBLIC_KEY } from '../../decorators/public.decorator.js';
import type { RequestWithContext } from '../../request-context/types/request-context.types.js';
import { resolveRequestContext } from '../../request-context/resolve-request-context.js';
import {
  ORGANISATION_CONTEXT_REQUIRED,
  PLATFORM_ACCESS_DENIED,
  PLATFORM_ONLY_KEY,
  REQUIRE_BRANCH_KEY,
  ROLE_ACCESS_DENIED,
  ROLES_KEY,
  SKIP_TENANT_KEY,
} from '../constants/access.constants.js';
import { AccessService } from '../service/access.service.js';
import { roleIsAllowed } from '../utils/permissions.js';

@Injectable()
export class AccessGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly accessService: AccessService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithContext>();
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const isPlatformOnly = this.reflector.getAllAndOverride<boolean>(
      PLATFORM_ONLY_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (isPlatformOnly) {
      if (!request.user?.isPlatformSuperAdmin) {
        throw new ForbiddenException(PLATFORM_ACCESS_DENIED);
      }
      return true;
    }

    const skipTenant = this.reflector.getAllAndOverride<boolean>(
      SKIP_TENANT_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (skipTenant) {
      return true;
    }

    const user = request.user;
    if (!user) {
      throw new UnauthorizedException(AUTHENTICATION_REQUIRED);
    }

    const headers = request.headers as Record<
      string,
      string | string[] | undefined
    >;
    const tenant = resolveRequestContext(headers, {
      userId: user.sub,
      isPlatformSuperAdmin: user.isPlatformSuperAdmin,
    });

    if (!tenant.organisationId) {
      throw new ForbiddenException(ORGANISATION_CONTEXT_REQUIRED);
    }

    const requireBranch = Boolean(
      this.reflector.getAllAndOverride<boolean>(REQUIRE_BRANCH_KEY, [
        context.getHandler(),
        context.getClass(),
      ]),
    );

    const access = await this.accessService.resolve({
      userId: user.sub,
      isPlatformSuperAdmin: user.isPlatformSuperAdmin,
      organisationId: tenant.organisationId,
      branchId: tenant.branchId,
      requireBranch,
    });

    const roles = this.reflector.getAllAndOverride<OrganisationRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (roles?.length && !roleIsAllowed(access.role, roles)) {
      throw new ForbiddenException(ROLE_ACCESS_DENIED);
    }

    request.access = access;
    return true;
  }
}
