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

export type RequestWithContext = Request & {
  requestContext: RequestContext;
};

@Injectable()
export class RequestContextInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<RequestWithContext>();
    request.requestContext = resolveRequestContext(
      request.headers as Record<string, string | string[] | undefined>,
    );
    return next.handle();
  }
}
