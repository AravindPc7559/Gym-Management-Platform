import { SetMetadata } from '@nestjs/common';
import type { OrganisationRole } from '@gym/types';
import { ROLES_KEY } from '../constants/access.constants.js';

/** Requires an active membership with one of these organisation roles. */
export const Roles = (...roles: OrganisationRole[]) =>
  SetMetadata(ROLES_KEY, roles);
