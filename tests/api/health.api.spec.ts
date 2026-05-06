import { expect, test } from '../fixtures/base.fixture';
import { expectIsoTimestamp } from '../utils/assertions';
import type { HealthResponse } from '../../src/server/types/domain';

test.describe('API health quality gate', () => {
  test('returns application health metadata with schema-like fields', async ({ apiClient }) => {
    const response = await apiClient.healthRaw();
    const body = (await response.json()) as HealthResponse;

    expect(response.status()).toBe(200);
    expect(body).toEqual(
      expect.objectContaining({
        status: 'ok',
        appName: 'QA Bank',
        version: expect.any(String),
        timestamp: expect.any(String),
      }),
    );
    expectIsoTimestamp(body.timestamp);
  });
});
