import { expect, test } from '../fixtures/base.fixture';
import { invalidUser, standardUser } from '../fixtures/users';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { validationMessages } from '../fixtures/test-data';

test.describe('Login UI quality gate', () => {
  test('user can login successfully and see the dashboard', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    await loginPage.goto();
    await loginPage.login(standardUser.username, standardUser.password);

    await dashboardPage.expectLoaded();
    await dashboardPage.expectOwner(standardUser.fullName);
  });

  test('invalid login shows a meaningful error', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login(invalidUser.username, invalidUser.password);

    await loginPage.expectInvalidLoginMessage(validationMessages.invalidCredentials);
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  });
});
