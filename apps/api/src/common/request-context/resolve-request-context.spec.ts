import { resolveRequestContext } from './resolve-request-context.js';

describe('resolveRequestContext', () => {
  it('starts empty when no headers or session are present', () => {
    expect(resolveRequestContext({})).toEqual({
      userId: null,
      organisationId: null,
      branchId: null,
      isPlatformSuperAdmin: false,
    });
  });

  it('reads organisation and branch from tenant headers', () => {
    expect(
      resolveRequestContext({
        'x-organisation-id': ' org-1 ',
        'x-branch-id': 'branch-1',
      }),
    ).toEqual({
      userId: null,
      organisationId: 'org-1',
      branchId: 'branch-1',
      isPlatformSuperAdmin: false,
    });
  });

  it('uses session identity and ignores spoofed user headers', () => {
    expect(
      resolveRequestContext(
        {
          'x-user-id': 'attacker',
          'x-organisation-id': 'org-1',
        },
        { userId: 'user-1', isPlatformSuperAdmin: true },
      ),
    ).toEqual({
      userId: 'user-1',
      organisationId: 'org-1',
      branchId: null,
      isPlatformSuperAdmin: true,
    });
  });
});
