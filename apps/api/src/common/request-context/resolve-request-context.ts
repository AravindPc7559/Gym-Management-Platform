import {
  BRANCH_ID_HEADER,
  ORGANISATION_ID_HEADER,
  type RequestContext,
} from '@gym/api-contracts';

const EMPTY_CONTEXT: RequestContext = {
  userId: null,
  organisationId: null,
  branchId: null,
  isPlatformSuperAdmin: false,
};

const readHeader = (
  headers: Record<string, string | string[] | undefined>,
  name: string,
): string | null => {
  const value = headers[name] ?? headers[name.toLowerCase()];
  if (Array.isArray(value)) {
    const first = value[0]?.trim();
    return first ? first : null;
  }

  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
};

/**
 * Resolves tenant scope for the current request.
 *
 * - `userId` and `isPlatformSuperAdmin` come from the session (ARA-70), never from headers.
 * - `organisationId` / `branchId` come from `x-organisation-id` / `x-branch-id`.
 * - Access checks against memberships happen in ARA-71.
 */
export const resolveRequestContext = (
  headers: Record<string, string | string[] | undefined>,
  session: Pick<RequestContext, "userId" | "isPlatformSuperAdmin"> = {
    userId: null,
    isPlatformSuperAdmin: false,
  },
): RequestContext => ({
  userId: session.userId,
  isPlatformSuperAdmin: session.isPlatformSuperAdmin,
  organisationId: readHeader(headers, ORGANISATION_ID_HEADER),
  branchId: readHeader(headers, BRANCH_ID_HEADER),
});

export const emptyRequestContext = (): RequestContext => ({ ...EMPTY_CONTEXT });
