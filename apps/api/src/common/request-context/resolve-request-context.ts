import {
  BRANCH_ID_HEADER,
  ORGANISATION_ID_HEADER,
  type RequestContext,
} from '@gym/api-contracts';
import { EMPTY_CONTEXT } from './types/request-context.types.js';
import { readHeader } from './utils/read-header.js';

/**
 * Resolves tenant scope for the current request.
 *
 * - `userId` and `isPlatformSuperAdmin` come from the session (ARA-70), never from headers.
 * - `organisationId` / `branchId` come from `x-organisation-id` / `x-branch-id`.
 * - AccessGuard proves membership and attaches `request.access`.
 */
export const resolveRequestContext = (
  headers: Record<string, string | string[] | undefined>,
  session: Pick<RequestContext, 'userId' | 'isPlatformSuperAdmin'> = {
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
