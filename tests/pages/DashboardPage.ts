import { expect, type Locator, type Page } from '@playwright/test';

interface TransactionDetails {
  description: string;
  recipientName: string;
  recipientAccountNo: string;
  amountText: string;
}

export class DashboardPage {
  readonly heading: Locator;
  readonly accountOwner: Locator;
  readonly accountNumber: Locator;
  readonly accountBalance: Locator;
  readonly transactionsList: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Dashboard' });
    this.accountOwner = page.getByTestId('account-owner');
    this.accountNumber = page.getByTestId('account-number');
    this.accountBalance = page.getByTestId('account-balance');
    this.transactionsList = page.getByTestId('transactions-list');
  }

  async expectLoaded(): Promise<void> {
    await expect(this.heading).toBeVisible();
    await expect(this.accountBalance).toBeVisible();
  }

  async expectOwner(fullName: string): Promise<void> {
    await expect(this.accountOwner).toHaveText(fullName);
  }

  async expectAccountNumber(accountNo: string): Promise<void> {
    await expect(this.accountNumber).toHaveText(accountNo);
  }

  async expectBalanceText(expectedText: string): Promise<void> {
    await expect(this.accountBalance).toHaveText(expectedText);
  }

  async expectTransaction(description: string): Promise<void> {
    await expect(this.transactionsList).toContainText(description);
  }

  async expectTransactionDetails(details: TransactionDetails): Promise<void> {
    await expect(this.transactionsList).toContainText(details.description);
    await expect(this.transactionsList).toContainText(details.recipientName);
    await expect(this.transactionsList).toContainText(details.recipientAccountNo);
    await expect(this.transactionsList).toContainText(details.amountText);
  }
}
