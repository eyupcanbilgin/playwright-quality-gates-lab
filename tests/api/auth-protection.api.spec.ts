import { expect, test } from '../fixtures/base.fixture';
import { expectErrorForField } from '../utils/assertions';
import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { ApiErrorResponse } from '../../src/server/types/domain';

const missingAuthError = {
  message: 'Authentication required.',
  field: 'authorization',
  fieldMessage: 'Bearer token is required.',
} as const;

const protectedRequests = [
  {
    name: 'account details',
    send: async (request: APIRequestContext): Promise<APIResponse> =>
      request.get('/api/accounts/me'),
  },
  {
    name: 'transactions',
    send: async (request: APIRequestContext): Promise<APIResponse> =>
      request.get('/api/transactions'),
  },
  {
    name: 'transfer creation',
    send: async (request: APIRequestContext): Promise<APIResponse> =>
      request.post('/api/transfers', {
        data: {
          recipientAccountNo: 'QA-ACC-2002',
          amount: 100,
          description: 'Unauthenticated transfer attempt',
        },
      }),
  },
] as const;

test.describe('API authentication protection quality gate', () => {
  for (const protectedRequest of protectedRequests) {
    test(`${protectedRequest.name} returns stable 401 error without auth`, async ({ request }) => {
      const response = await protectedRequest.send(request);
      const body = (await response.json()) as ApiErrorResponse;

      expect(response.status()).toBe(401);
      expect(body.message).toBe(missingAuthError.message);
      expectErrorForField(body, missingAuthError.field, missingAuthError.fieldMessage);
    });
  }

  test('account details returns stable 401 error for an invalid token', async ({ request }) => {
    const response = await request.get('/api/accounts/me', {
      headers: {
        Authorization: 'Bearer qa-bank-demo-token-invalid',
      },
    });
    const body = (await response.json()) as ApiErrorResponse;

    expect(response.status()).toBe(401);
    expect(body.message).toBe('Invalid session.');
    expectErrorForField(body, 'authorization', 'Bearer token is invalid for this demo session.');
  });
});
