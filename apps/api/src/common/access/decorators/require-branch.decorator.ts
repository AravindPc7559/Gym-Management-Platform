import { SetMetadata } from '@nestjs/common';
import { REQUIRE_BRANCH_KEY } from '../constants/access.constants.js';

/** Tenant route that also requires `x-branch-id`. */
export const RequireBranch = () => SetMetadata(REQUIRE_BRANCH_KEY, true);
