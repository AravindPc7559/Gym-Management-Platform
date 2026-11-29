import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { IS_PUBLIC_KEY } from '../../../common/decorators/public.decorator.js';
import type { RequestWithContext } from '../../../common/request-context/types/request-context.types.js';
import {
  AUTHENTICATION_REQUIRED,
  INVALID_OR_EXPIRED_TOKEN,
} from '../constants/auth.constants.js';
import type { JwtAccessPayload } from '../types/auth.types.js';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<RequestWithContext>();
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const header = request.headers.authorization;
    const hasBearer = Boolean(header?.startsWith('Bearer '));
    const payload = this.readAccessToken(request);
    if (payload) {
      request.user = payload;
    }

    if (isPublic) {
      return true;
    }

    if (hasBearer && !payload) {
      throw new UnauthorizedException(INVALID_OR_EXPIRED_TOKEN);
    }

    if (!payload) {
      throw new UnauthorizedException(AUTHENTICATION_REQUIRED);
    }

    return true;
  }

  private readAccessToken(
    request: RequestWithContext,
  ): JwtAccessPayload | null {
    const header = request.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      return null;
    }

    const token = header.slice('Bearer '.length).trim();
    if (!token) {
      return null;
    }

    try {
      return this.jwt.verify<JwtAccessPayload>(token);
    } catch {
      return null;
    }
  }
}
