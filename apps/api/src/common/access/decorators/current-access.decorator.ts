import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { RequestWithContext } from '../../request-context/types/request-context.types.js';

/** Proven tenant membership attached by AccessGuard. */
export const CurrentAccess = createParamDecorator(
  (_data: unknown, context: ExecutionContext) => {
    const request = context.switchToHttp().getRequest<RequestWithContext>();
    return request.access;
  },
);
