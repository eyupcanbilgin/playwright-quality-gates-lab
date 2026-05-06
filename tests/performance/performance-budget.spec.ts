import { expect, test } from '../fixtures/base.fixture';
import { LoginPage } from '../pages/LoginPage';
import { formatExpectedMoney } from '../utils/money';

test.describe('Performance smoke quality gate', () => {
  test('dashboard loads cleanly without failed important requests or console errors', async ({
    page,
    standardUser,
  }) => {
    const consoleErrors: string[] = [];
    const failedImportantRequests: string[] = [];

    page.on('console', (message) => {
      if (message.type() === 'error') {
        consoleErrors.push(message.text());
      }
    });

    page.on('response', (response) => {
      const url = response.url();
      const isImportantRequest =
        url.includes('/api/') || url.endsWith('/app.js') || url.endsWith('/styles.css');

      if (isImportantRequest && response.status() >= 400) {
        failedImportantRequests.push(`${response.status()} ${url}`);
      }
    });

    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(standardUser.username, standardUser.password);

    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
    await expect(page.getByTestId('account-balance')).toHaveText(
      formatExpectedMoney(standardUser.initialBalance),
    );
    await expect(page.getByTestId('transfer-form')).toBeVisible();
    await expect(page.getByTestId('transactions-list')).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(failedImportantRequests).toEqual([]);
  });
});
