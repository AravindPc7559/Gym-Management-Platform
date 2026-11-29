import { SetMetadata } from '@nestjs/common';
import { PLATFORM_ONLY_KEY } from '../constants/access.constants.js';

/** Route is limited to platform super admins and has no gym tenant. */
export const PlatformOnly = () => SetMetadata(PLATFORM_ONLY_KEY, true);
