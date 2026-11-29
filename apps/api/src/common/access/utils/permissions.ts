import type { OrganisationRole } from '@gym/types';
import type { Capability } from '../types/access.types.js';

const OWNER_CAPABILITIES: Capability[] = [
  'organisation.settings',
  'branches.manage',
  'staff.invite',
  'members.invite',
  'memberships.manage_plans',
  'memberships.sell',
  'payments.manage',
  'payments.own',
  'attendance.monitor',
  'attendance.workspace',
  'attendance.correct',
  'exercises.manage',
  'workouts.assign',
  'nutrition.own',
  'reports.business',
];

const ADMIN_CAPABILITIES: Capability[] = [
  'branches.manage',
  'staff.invite',
  'members.invite',
  'memberships.manage_plans',
  'memberships.sell',
  'payments.manage',
  'payments.own',
  'attendance.workspace',
  'attendance.correct',
  'exercises.manage',
  'workouts.assign',
  'nutrition.own',
  'reports.business',
];

const TRAINER_CAPABILITIES: Capability[] = [
  'exercises.manage',
  'workouts.assign',
  'nutrition.own',
];

const MEMBER_CAPABILITIES: Capability[] = [
  'payments.own',
  'attendance.self',
  'workouts.own',
  'nutrition.own',
];

const ROLE_CAPABILITIES: Record<OrganisationRole, readonly Capability[]> = {
  gym_owner: OWNER_CAPABILITIES,
  gym_admin: ADMIN_CAPABILITIES,
  trainer: TRAINER_CAPABILITIES,
  member: MEMBER_CAPABILITIES,
};

const PLATFORM_CAPABILITIES: Capability[] = [
  'organisation.create',
  'organisation.suspend',
];

export const hasCapability = (
  role: OrganisationRole,
  capability: Capability,
): boolean => ROLE_CAPABILITIES[role].includes(capability);

export const platformHasCapability = (capability: Capability): boolean =>
  PLATFORM_CAPABILITIES.includes(capability);

export const roleIsAllowed = (
  role: OrganisationRole,
  allowed: OrganisationRole[],
): boolean => allowed.includes(role);
