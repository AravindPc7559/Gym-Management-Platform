import { ForbiddenException, NotFoundException } from '@nestjs/common';
import type { AccessContext } from '../types/access.types.js';
import {
  assertAllowedBranch,
  assertBranchOwned,
  assertOrganisationOwned,
} from './record-access.js';

const access = (overrides: Partial<AccessContext> = {}): AccessContext => ({
  userId: 'user-a',
  organisationId: 'org-a',
  membershipId: 'mem-a',
  role: 'gym_admin',
  branchId: 'branch-a',
  allowedBranchIds: ['branch-a'],
  isPlatformSuperAdmin: false,
  ...overrides,
});

describe('record-access', () => {
  it('returns 404 when a record belongs to another organisation', () => {
    expect(() =>
      assertOrganisationOwned(
        { id: 'rec-1', organisationId: 'org-b' },
        access(),
      ),
    ).toThrow(NotFoundException);
  });

  it('returns 404 when the record is missing', () => {
    expect(() => assertOrganisationOwned(null, access())).toThrow(
      NotFoundException,
    );
  });

  it('returns the record when it is in the caller organisation', () => {
    const record = { id: 'rec-1', organisationId: 'org-a' };
    expect(assertOrganisationOwned(record, access())).toBe(record);
  });

  it('returns 403 when the branch is in-org but not assigned', () => {
    expect(() => assertAllowedBranch(access(), 'branch-other')).toThrow(
      ForbiddenException,
    );
  });

  it('returns 404 then 403 for a branch record in another org vs unassigned', () => {
    expect(() =>
      assertBranchOwned(
        { organisationId: 'org-b', branchId: 'branch-b' },
        access(),
      ),
    ).toThrow(NotFoundException);

    expect(() =>
      assertBranchOwned(
        { organisationId: 'org-a', branchId: 'branch-unassigned' },
        access(),
      ),
    ).toThrow(ForbiddenException);
  });
});
