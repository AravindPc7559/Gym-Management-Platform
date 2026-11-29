import type { RequestContext } from '@gym/api-contracts';
import type { Request } from 'express';
import type { AccessContext } from '../../access/types/access.types.js';

export type RequestUser = {
  sub: string;
  isPlatformSuperAdmin: boolean;
};

export type RequestWithContext = Request & {
  requestContext: RequestContext;
  user?: RequestUser;
  access?: AccessContext;
};

export const EMPTY_CONTEXT: RequestContext = {
  userId: null,
  organisationId: null,
  branchId: null,
  isPlatformSuperAdmin: false,
};
