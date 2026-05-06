import { test } from '../fixtures/base.fixture';
import { demoRecipient, validationMessages } from '../fixtures/test-data';
import { DashboardPage } from '../pages/DashboardPage';
import { TransferPage } from '../pages/TransferPage';
import { formatExpectedMoney } from '../utils/money';

test.describe('Transfer UI quality gate', () => {
  test('user can create a valid transfer and see it in the transaction list', async ({
    loggedInPage,
    createTransferData,
    standardUser,
  }) => {
    const dashboardPage = new DashboardPage(loggedInPage);
    const transferPage = new TransferPage(loggedInPage);
    const transfer = createTransferData({
      amount: 210,
      description: 'UI transfer appears in list',
    });

    await transferPage.submitTransfer(transfer);

    await transferPage.expectSuccess(transfer.description);
    await dashboardPage.expectBalanceText(
      formatExpectedMoney(standardUser.initialBalance - transfer.amount),
    );
    await dashboardPage.expectTransactionDetails({
      description: transfer.description,
      recipientName: demoRecipient.name,
      recipientAccountNo: demoRecipient.accountNo,
      amountText: formatExpectedMoney(-transfer.amount),
    });
  });

  test('transfer form shows validation error for an empty recipient', async ({
    loggedInPage,
    createTransferData,
  }) => {
    const transferPage = new TransferPage(loggedInPage);

    await transferPage.submitTransfer(
      createTransferData({
        recipientAccountNo: '',
        amount: 100,
        description: 'Missing recipient',
      }),
    );

    await transferPage.expectError(validationMessages.emptyRecipient);
  });

  test('transfer form shows validation error for a zero amount', async ({
    loggedInPage,
    createTransferData,
  }) => {
    const transferPage = new TransferPage(loggedInPage);

    await transferPage.submitTransfer(
      createTransferData({
        amount: 0,
        description: 'Invalid amount',
      }),
    );

    await transferPage.expectError(validationMessages.invalidAmount);
  });

  test('transfer form shows insufficient balance error', async ({
    loggedInPage,
    createTransferData,
  }) => {
    const transferPage = new TransferPage(loggedInPage);

    await transferPage.submitTransfer(
      createTransferData({
        amount: 999999,
        description: 'Too much money',
      }),
    );

    await transferPage.expectError(validationMessages.insufficientBalance);
  });
});
