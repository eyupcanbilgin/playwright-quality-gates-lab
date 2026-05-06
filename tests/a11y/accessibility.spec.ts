import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, test } from '../fixtures/base.fixture';
import { LoginPage } from '../pages/LoginPage';

test.describe('Accessibility smoke quality gate', () => {
  test('login page has no serious or critical axe violations', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();

    await expectNoSeriousOrCriticalViolations(page);
  });

  test('dashboard has no serious or critical axe violations', async ({ loggedInPage }) => {
    await expect(loggedInPage.getByRole('heading', { name: 'Dashboard' })).toBeVisible();

    await expectNoSeriousOrCriticalViolations(loggedInPage);
  });

  test('transfer form has no serious or critical axe violations', async ({ loggedInPage }) => {
    await expect(loggedInPage.getByTestId('transfer-form')).toBeVisible();

    await expectNoSeriousOrCriticalViolations(loggedInPage);
  });
});

async function expectNoSeriousOrCriticalViolations(page: Page): Promise<void> {
  const results = await new AxeBuilder({ page }).analyze();
  const blockingViolations = results.violations.filter(
    (violation) => violation.impact === 'serious' || violation.impact === 'critical',
  );

  expect(blockingViolations, JSON.stringify(blockingViolations, null, 2)).toEqual([]);
}
