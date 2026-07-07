import { setupServer } from 'msw/node';
import { handlers } from './handlers';

/** Node MSW server for tests. See msw.demo.test.ts for the lifecycle pattern. */
export const server = setupServer(...handlers);
