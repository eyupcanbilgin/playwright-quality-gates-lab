import { expect } from '@playwright/test';
import type { ApiErrorResponse } from '../../src/server/types/domain';

export function expectErrorForField(
  body: ApiErrorResponse,
  field: string,
  expectedMessage: string,
): void {
  expect(body.errors).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        field,
        message: expectedMessage,
      }),
    ]),
  );
}

export function expectIsoTimestamp(value: string): void {
  expect(value).toEqual(expect.stringMatching(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/));
}
