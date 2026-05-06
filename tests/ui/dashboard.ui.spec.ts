import { test } from '../fixtures/base.fixture';
import { DashboardPage } from '../pages/DashboardPage';
import { formatExpectedMoney } from '../utils/money';

test.describe('Dashboard UI quality gate', () => {
  test('dashboard shows balance and account owner for the standard user', async ({
    loggedInPage,
    standardUser,
  }) => {
    const dashboardPage = new DashboardPage(loggedInPage);

    await dashboardPage.expectLoaded();
    await dashboardPage.expectOwner(standardUser.fullName);
    await dashboardPage.expectAccountNumber(standardUser.accountNo);
    await dashboardPage.expectBalanceText(formatExpectedMoney(standardUser.initialBalance));
  });
});
