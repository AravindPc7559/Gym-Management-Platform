import type { ExecutionContext } from '@nestjs/common';
import { AppGuard } from './app.guard.js';
import type { AccessGuard } from './access.guard.js';
import type { JwtAuthGuard } from '../../../modules/auth/guards/jwt-auth.guard.js';

describe('AppGuard', () => {
  const context = {} as ExecutionContext;

  it('runs jwt authentication before tenant access', async () => {
    const order: string[] = [];
    const jwtAuthGuard = {
      canActivate: vi.fn(() => {
        order.push('jwt');
        return true;
      }),
    };
    const accessGuard = {
      canActivate: vi.fn(async () => {
        order.push('access');
        return true;
      }),
    };

    const guard = new AppGuard(
      jwtAuthGuard as unknown as JwtAuthGuard,
      accessGuard as unknown as AccessGuard,
    );

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(order).toEqual(['jwt', 'access']);
  });

  it('does not run access when authentication fails', async () => {
    const accessGuard = { canActivate: vi.fn() };
    const guard = new AppGuard(
      { canActivate: vi.fn(() => false) } as unknown as JwtAuthGuard,
      accessGuard as unknown as AccessGuard,
    );

    await expect(guard.canActivate(context)).resolves.toBe(false);
    expect(accessGuard.canActivate).not.toHaveBeenCalled();
  });
});
