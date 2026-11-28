import { createParamDecorator, type ExecutionContext } from '@nestjs/common';

/** Request user is attached by auth guards in ARA-70. */
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext) => {
    const request = context.switchToHttp().getRequest<{ user?: unknown }>();
    return request.user;
  },
);
