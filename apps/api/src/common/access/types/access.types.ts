import type { OrganisationRole } from '@gym/types';

export type AccessContext = {
  userId: string;
  organisationId: string;
  membershipId: string;
  role: OrganisationRole;
  branchId: string | null;
  allowedBranchIds: string[];
  isPlatformSuperAdmin: boolean;
};

export type Capability =
  | 'organisation.create'
  | 'organisation.suspend'
  | 'organisation.settings'
  | 'branches.manage'
  | 'staff.invite'
  | 'members.invite'
  | 'memberships.manage_plans'
  | 'memberships.sell'
  | 'payments.manage'
  | 'payments.own'
  | 'attendance.monitor'
  | 'attendance.workspace'
  | 'attendance.self'
  | 'attendance.correct'
  | 'exercises.manage'
  | 'workouts.assign'
  | 'workouts.own'
  | 'nutrition.own'
  | 'reports.business';
