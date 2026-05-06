import { expect, type Locator, type Page } from '@playwright/test';
import type { TransferRequest } from '../../src/server/types/domain';

export class TransferPage {
  readonly form: Locator;
  readonly recipientAccountInput: Locator;
  readonly amountInput: Locator;
  readonly descriptionInput: Locator;
  readonly submitButton: Locator;
  readonly alert: Locator;

  constructor(private readonly page: Page) {
    this.form = page.getByTestId('transfer-form');
    this.recipientAccountInput = page.getByTestId('transfer-recipient-account');
    this.amountInput = page.getByTestId('transfer-amount');
    this.descriptionInput = page.getByTestId('transfer-description');
    this.submitButton = page.getByTestId('submit-transfer');
    this.alert = this.form.getByRole('alert');
  }

  async submitTransfer(transfer: TransferRequest): Promise<void> {
    await this.recipientAccountInput.fill(transfer.recipientAccountNo);
    await this.amountInput.fill(String(transfer.amount));
    await this.descriptionInput.fill(transfer.description);
    await this.submitButton.click();
  }

  async expectSuccess(message: string): Promise<void> {
    await expect(this.alert).toHaveClass(/alert-success/);
    await expect(this.alert).toContainText(message);
  }

  async expectError(message: string): Promise<void> {
    await expect(this.alert).toHaveClass(/alert-error/);
    await expect(this.alert).toContainText(message);
  }
}
