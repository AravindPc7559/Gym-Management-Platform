import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import { emptyRequestContext } from './resolve-request-context.js';
import type { RequestWithContext } from './types/request-context.types.js';

export const TenantContext = createParamDecorator(
  (_data: unknown, context: ExecutionContext) => {
    const request = context.switchToHttp().getRequest<RequestWithContext>();
    return request.requestContext ?? emptyRequestContext();
  },
);
