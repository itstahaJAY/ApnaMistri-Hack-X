import { mockWorkersApi } from './mock/mockWorkersApi';
import type { WorkersApi } from './types';

/** BACKEND(nearby-workers): put the real `WorkersApi` here and delete the mock folder. */
export const workersApi: WorkersApi = mockWorkersApi;
