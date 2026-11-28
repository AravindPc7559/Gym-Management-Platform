# Tenancy and request context

**Linear:** [ARA-69](https://linear.app/aravindpc/issue/ARA-69/design-identity-organisation-and-branch-schema)

Product rules live in [v1-scope.md](./v1-scope.md). This file is how they are stored and resolved.

## Models

| Table | Purpose |
| --- | --- |
| `users` | Global identity (email and/or phone). Not a gym member by itself. |
| `organisations` | Gym company. Status `active` / `suspended` / `inactive`. |
| `branches` | Physical location. Status `active` / `inactive`. Unique `(organisation_id, slug)`. |
| `organisation_memberships` | One role per user per organisation. Unique `(user_id, organisation_id)`. |
| `branch_assignments` | Admin/trainer access to a branch. Owners do not need rows here. |

`platform_super_admin` is `users.is_platform_super_admin`, not an organisation role.

Organisation roles: `gym_owner`, `gym_admin`, `trainer`, `member`.

PT member is a later membership-contract entitlement, not a second user or org role.

A user may have memberships in many organisations (member at gym A, trainer at gym B) without duplicating the `users` row.

Members may set `home_branch_id` on the membership. Staff use `branch_assignments`.

## Request context

Every HTTP request gets a `RequestContext`:

1. `userId` — from the JWT access token (`sub`). Never from a client header.
2. `organisationId` — `x-organisation-id`
3. `branchId` — `x-branch-id` when the action is branch-scoped
4. `isPlatformSuperAdmin` — from the JWT access token

Platform super admin calls have no gym context unless they act on a named organisation (create / suspend / reactivate).

`RequestContextInterceptor` attaches this object. ARA-71 must still prove the caller belongs to that organisation/branch before reading or writing gym data.
