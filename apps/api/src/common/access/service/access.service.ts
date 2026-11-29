import { ForbiddenException, Injectable } from '@nestjs/common';
import {
  BRANCH_ACCESS_DENIED,
  BRANCH_CONTEXT_REQUIRED,
  ORGANISATION_ACCESS_DENIED,
} from '../constants/access.constants.js';
import { AccessRepository } from '../repository/access.repository.js';
import type { AccessContext } from '../types/access.types.js';

type MembershipRecord = NonNullable<
  Awaited<ReturnType<AccessRepository['findMembership']>>
>;

@Injectable()
export class AccessService {
  constructor(private readonly accessRepository: AccessRepository) {}

  async resolve(input: {
    userId: string;
    isPlatformSuperAdmin: boolean;
    organisationId: string;
    branchId: string | null;
    requireBranch: boolean;
  }): Promise<AccessContext> {
    const membership = await this.accessRepository.findMembership(
      input.userId,
      input.organisationId,
    );

    if (
      !membership ||
      membership.status !== 'active' ||
      membership.organisation.status !== 'active'
    ) {
      throw new ForbiddenException(ORGANISATION_ACCESS_DENIED);
    }

    const allowedBranchIds = this.allowedBranchIds(membership);
    const branchId = input.branchId;

    if (input.requireBranch && !branchId) {
      throw new ForbiddenException(BRANCH_CONTEXT_REQUIRED);
    }

    if (branchId && !allowedBranchIds.includes(branchId)) {
      throw new ForbiddenException(BRANCH_ACCESS_DENIED);
    }

    return {
      userId: input.userId,
      organisationId: membership.organisationId,
      membershipId: membership.id,
      role: membership.role,
      branchId,
      allowedBranchIds,
      isPlatformSuperAdmin: input.isPlatformSuperAdmin,
    };
  }

  private allowedBranchIds(membership: MembershipRecord): string[] {
    const orgBranchIds = membership.organisation.branches.map(
      (branch) => branch.id,
    );

    if (membership.role === 'gym_owner') {
      return orgBranchIds;
    }

    if (membership.role === 'member') {
      return membership.homeBranchId &&
        orgBranchIds.includes(membership.homeBranchId)
        ? [membership.homeBranchId]
        : [];
    }

    return membership.assignments
      .map((assignment) => assignment.branchId)
      .filter((branchId) => orgBranchIds.includes(branchId));
  }
}
