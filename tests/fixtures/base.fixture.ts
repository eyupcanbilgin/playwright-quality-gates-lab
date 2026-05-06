import { test as base } from '@playwright/test';
import { standardUser } from './users';
import { ApiClient } from '../utils/apiClient';
import { createTransferData } from '../utils/dataFactory';
import { LoginPage } from '../pages/LoginPage';
import type { Page } from '@playwright/test';
import type { TransferRequest } from '../../src/server/types/domain';

interface QualityGateFixtures {
  apiClient: ApiClient;
  authenticatedApiClient: ApiClient;
  standardUser: typeof standardUser;
  createTransferData: (overrides?: Partial<TransferRequest>) => TransferRequest;
  loggedInPage: Page;
  resetTestData: void;
}

export const test = base.extend<QualityGateFixtures>({
  apiClient: async ({ request }, use) => {
    await use(new ApiClient(request));
  },

  standardUser: async ({ browserName }, use) => {
    void browserName;
    await use(standardUser);
  },

  createTransferData: async ({ browserName }, use) => {
    void browserName;
    await use(createTransferData);
  },

  authenticatedApiClient: async ({ request, resetTestData }, use) => {
    void resetTestData;
    const client = new ApiClient(request);
    await client.login(standardUser);
    await use(client);
  },

  loggedInPage: async ({ page, resetTestData }, use) => {
    void resetTestData;
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(standardUser.username, standardUser.password);
    await use(page);
  },

  resetTestData: [
    async ({ request }, use) => {
      const client = new ApiClient(request);
      await client.resetTestData();
      await use();
    },
    { auto: true },
  ],
});

export { expect } from '@playwright/test';
