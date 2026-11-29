import {
  type CallHandler,
  type ExecutionContext,
  Injectable,
  type NestInterceptor,
} from '@nestjs/common';
import type { Observable } from 'rxjs';
import { resolveRequestContext } from './resolve-request-context.js';
import type { RequestWithContext } from './types/request-context.types.js';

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
