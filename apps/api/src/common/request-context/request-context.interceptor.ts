import {
  type CallHandler,
  type ExecutionContext,
  Injectable,
  type NestInterceptor,
} from '@nestjs/common';
import type { RequestContext } from '@gym/api-contracts';
import type { Request } from 'express';
import type { Observable } from 'rxjs';
import { resolveRequestContext } from './resolve-request-context.js';

export type RequestUser = {
  sub: string;
  isPlatformSuperAdmin: boolean;
};

export type RequestWithContext = Request & {
  requestContext: RequestContext;
  user?: RequestUser;
};

@Injectable()
export class RequestContextInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<RequestWithContext>();
    const session = request.user
      ? {
          userId: request.user.sub,
          isPlatformSuperAdmin: request.user.isPlatformSuperAdmin,
        }
      : undefined;
    request.requestContext = resolveRequestContext(
      request.headers as Record<string, string | string[] | undefined>,
      session,
    );
    return next.handle();
  }
}
