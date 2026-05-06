import { expect, test } from '../fixtures/base.fixture';
import { invalidUser, lockedUser } from '../fixtures/users';
import { validationMessages } from '../fixtures/test-data';
import { expectErrorForField } from '../utils/assertions';
import type { LoginSuccessResponse } from '../../src/server/types/domain';

test.describe('API authentication quality gate', () => {
  test('returns a demo session object for valid credentials', async ({
    apiClient,
    standardUser,
  }) => {
    const response = await apiClient.loginRaw(standardUser);
    const body = (await response.json()) as LoginSuccessResponse;

    expect(response.status()).toBe(200);
    expect(body).toEqual(
      expect.objectContaining({
        session: expect.objectContaining({
          token: expect.stringContaining('qa-bank-demo-token'),
          userId: expect.any(String),
          expiresAt: expect.any(String),
        }),
        user: expect.objectContaining({
          username: standardUser.username,
          fullName: standardUser.fullName,
        }),
      }),
    );
  });

  test('returns a stable 401 error for invalid credentials', async ({ apiClient }) => {
    const response = await apiClient.loginRaw(invalidUser);
    const body = await apiClient.parseError(response);

    expect(response.status()).toBe(401);
    expect(body.message).toBe(validationMessages.invalidCredentials);
    expectErrorForField(body, 'credentials', 'The supplied credentials are not valid.');
  });

  test('returns a clear locked-user response for the locked demo account', async ({
    apiClient,
  }) => {
    const response = await apiClient.loginRaw(lockedUser);
    const body = await apiClient.parseError(response);

    expect(response.status()).toBe(423);
    expect(body.message).toBe('User account is locked.');
    expectErrorForField(body, 'username', 'This demo user is locked.');
  });
});
