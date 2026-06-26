import '@testing-library/jest-dom';
import { server } from '../__tests__/msw-server';

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());