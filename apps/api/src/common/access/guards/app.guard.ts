import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { JwtAuthGuard } from '../../../modules/auth/guards/jwt-auth.guard.js';
import { AccessGuard } from './access.guard.js';

/**
 * Single APP_GUARD pipeline: authenticate, then authorise.
 * JwtAuthGuard and AccessGuard stay separate; this only fixes run order.
 */
@Injectable()
export class AppGuard implements CanActivate {
  constructor(
    private readonly jwtAuthGuard: JwtAuthGuard,
    private readonly accessGuard: AccessGuard,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const authenticated = await Promise.resolve(
      this.jwtAuthGuard.canActivate(context),
    );
    if (!authenticated) {
      return false;
    }
    return this.accessGuard.canActivate(context);
  }
}
