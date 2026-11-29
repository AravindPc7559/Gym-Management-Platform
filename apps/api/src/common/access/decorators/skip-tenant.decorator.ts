import { SetMetadata } from '@nestjs/common';
import { SKIP_TENANT_KEY } from '../constants/access.constants.js';

/** Authenticated route that is not organisation-scoped (e.g. /auth/me). */
export const SkipTenant = () => SetMetadata(SKIP_TENANT_KEY, true);
