import { mockAuthApi } from './mock/mockAuthApi';
import type { AuthApi } from './types';

/** BACKEND(auth): put the real implementation of `AuthApi` here and delete the mock folder. */
export const authApi: AuthApi = mockAuthApi;

export type { Restriction, Session } from './types';
