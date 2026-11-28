export const ROLES = [
  "platform_super_admin",
  "gym_owner",
  "gym_admin",
  "trainer",
  "member",
  "pt_member",
] as const;

export type Role = (typeof ROLES)[number];

export const ORGANISATION_ROLES = [
  "gym_owner",
  "gym_admin",
  "trainer",
  "member",
] as const;

export type OrganisationRole = (typeof ORGANISATION_ROLES)[number];

export const ORGANISATION_MEMBERSHIP_STATUSES = [
  "active",
  "disabled",
] as const;

export type OrganisationMembershipStatus =
  (typeof ORGANISATION_MEMBERSHIP_STATUSES)[number];

export const ORGANISATION_STATUSES = [
  "active",
  "suspended",
  "inactive",
] as const;

export type OrganisationStatus = (typeof ORGANISATION_STATUSES)[number];

export const BRANCH_STATUSES = ["active", "inactive"] as const;

export type BranchStatus = (typeof BRANCH_STATUSES)[number];

export const MEMBER_STATUSES = [
  "pending",
  "active",
  "inactive",
  "blocked",
] as const;

export type MemberStatus = (typeof MEMBER_STATUSES)[number];

export const MEMBERSHIP_CONTRACT_STATUSES = [
  "pending_payment",
  "active",
  "frozen",
  "expired",
  "cancelled",
] as const;

export type MembershipContractStatus =
  (typeof MEMBERSHIP_CONTRACT_STATUSES)[number];

/** ISO 4217. V1 stores money as integer paise. */
export const V1_CURRENCY = "INR" as const;

export type V1Currency = typeof V1_CURRENCY;
