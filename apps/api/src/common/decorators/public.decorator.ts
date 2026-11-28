import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/** Marks a route as unauthenticated. Auth guards (ARA-70) will honour this. */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
