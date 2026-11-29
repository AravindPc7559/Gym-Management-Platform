import { ForbiddenException, NotFoundException } from '@nestjs/common';
import {
  BRANCH_ACCESS_DENIED,
  RECORD_NOT_FOUND,
} from '../constants/access.constants.js';
import type { AccessContext } from '../types/access.types.js';

export const assertOrganisationOwned = <T extends { organisationId: string }>(
  record: T | null | undefined,
  access: AccessContext,
): T => {
  if (!record || record.organisationId !== access.organisationId) {
    throw new NotFoundException(RECORD_NOT_FOUND);
  }
  return record;
};

export const assertAllowedBranch = (
  access: AccessContext,
  branchId: string,
): void => {
  if (!access.allowedBranchIds.includes(branchId)) {
    throw new ForbiddenException(BRANCH_ACCESS_DENIED);
  }
};

export const assertBranchOwned = <
  T extends { organisationId: string; branchId: string },
>(
  record: T | null | undefined,
  access: AccessContext,
): T => {
  const owned = assertOrganisationOwned(record, access);
  assertAllowedBranch(access, owned.branchId);
  return owned;
};
