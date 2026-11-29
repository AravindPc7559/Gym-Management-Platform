import { hasCapability, platformHasCapability, roleIsAllowed } from './permissions.js';

describe('permissions', () => {
  it('gives owners org control and denies organisation create/suspend', () => {
    expect(hasCapability('gym_owner', 'organisation.settings')).toBe(true);
    expect(hasCapability('gym_owner', 'reports.business')).toBe(true);
    expect(hasCapability('gym_owner', 'organisation.create')).toBe(false);
  });

  it('keeps trainers off payments and memberships', () => {
    expect(hasCapability('trainer', 'exercises.manage')).toBe(true);
    expect(hasCapability('trainer', 'payments.manage')).toBe(false);
    expect(hasCapability('trainer', 'members.invite')).toBe(false);
  });

  it('limits members to own data', () => {
    expect(hasCapability('member', 'payments.own')).toBe(true);
    expect(hasCapability('member', 'attendance.self')).toBe(true);
    expect(hasCapability('member', 'reports.business')).toBe(false);
  });

  it('limits platform super admin to organisation lifecycle', () => {
    expect(platformHasCapability('organisation.create')).toBe(true);
    expect(platformHasCapability('organisation.suspend')).toBe(true);
    expect(platformHasCapability('payments.manage')).toBe(false);
  });

  it('checks allowed organisation roles', () => {
    expect(roleIsAllowed('gym_owner', ['gym_owner', 'gym_admin'])).toBe(true);
    expect(roleIsAllowed('trainer', ['gym_owner'])).toBe(false);
  });
});
