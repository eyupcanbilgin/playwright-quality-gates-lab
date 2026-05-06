import { expect, test } from '../fixtures/base.fixture';
import { demoRecipient, initialTransactionCount, validationMessages } from '../fixtures/test-data';
import { expectErrorForField } from '../utils/assertions';
import type { Account, Transaction } from '../../src/server/types/domain';

interface TransferResponse {
  transaction: Transaction;
  account: Account;
}

test.describe('API account and transfer quality gates', () => {
  test('returns authenticated account details for the standard user', async ({
    authenticatedApiClient,
    standardUser,
  }) => {
    const response = await authenticatedApiClient.getAccountRaw();
    const account = await authenticatedApiClient.getAccount();

    expect(response.status()).toBe(200);
    expect(account.ownerName).toBe(standardUser.fullName);
    expect(account.accountNo).toBe(standardUser.accountNo);
    expect(account.balance).toBe(standardUser.initialBalance);
    expect(account.currency).toBe('TRY');
  });

  test('creates a valid transfer, decreases balance, and records the transaction', async ({
    authenticatedApiClient,
    createTransferData,
    standardUser,
  }) => {
    const transfer = createTransferData({
      amount: 375.5,
      description: 'API created transfer',
    });
    const response = await authenticatedApiClient.createTransferRaw(transfer);
    const body = (await response.json()) as TransferResponse;
    const account = await authenticatedApiClient.getAccount();
    const transactions = await authenticatedApiClient.getTransactions();

    expect(response.status()).toBe(201);
    expect(body.transaction).toEqual(
      expect.objectContaining({
        recipientName: demoRecipient.name,
        recipientAccountNo: demoRecipient.accountNo,
        amount: -375.5,
        description: transfer.description,
      }),
    );
    expect(body.account.balance).toBe(standardUser.initialBalance - 375.5);
    expect(account.balance).toBe(standardUser.initialBalance - 375.5);
    expect(transactions.transactions).toHaveLength(initialTransactionCount + 1);
    expect(transactions.transactions[0]).toEqual(
      expect.objectContaining({
        description: transfer.description,
        balanceAfter: standardUser.initialBalance - 375.5,
      }),
    );
  });

  test('returns validation errors with a stable body shape', async ({
    authenticatedApiClient,
    createTransferData,
  }) => {
    const response = await authenticatedApiClient.createTransferRaw(
      createTransferData({
        recipientAccountNo: '',
        amount: 0,
        description: '',
      }),
    );
    const body = await authenticatedApiClient.parseError(response);

    expect(response.status()).toBe(400);
    expect(body.message).toBe('Validation failed.');
    expectErrorForField(body, 'recipientAccountNo', validationMessages.emptyRecipient);
    expectErrorForField(body, 'amount', validationMessages.invalidAmount);
    expectErrorForField(body, 'description', 'Transfer description is required.');
  });

  test('does not mutate balance when recipient validation fails', async ({
    authenticatedApiClient,
    createTransferData,
    standardUser,
  }) => {
    const response = await authenticatedApiClient.createTransferRaw(
      createTransferData({
        recipientAccountNo: 'QA-ACC-9999',
        amount: 150,
        description: 'Unknown recipient',
      }),
    );
    const body = await authenticatedApiClient.parseError(response);
    const account = await authenticatedApiClient.getAccount();
    const transactions = await authenticatedApiClient.getTransactions();

    expect(response.status()).toBe(400);
    expect(body.message).toBe('Validation failed.');
    expectErrorForField(
      body,
      'recipientAccountNo',
      'Recipient account number is not registered in the demo data.',
    );
    expect(account.balance).toBe(standardUser.initialBalance);
    expect(transactions.transactions).toHaveLength(initialTransactionCount);
  });

  test('returns a meaningful insufficient balance response', async ({
    authenticatedApiClient,
    createTransferData,
  }) => {
    const response = await authenticatedApiClient.createTransferRaw(
      createTransferData({
        amount: 999999,
        description: 'Amount over balance',
      }),
    );
    const body = await authenticatedApiClient.parseError(response);

    expect(response.status()).toBe(422);
    expect(body.message).toBe('Insufficient balance.');
    expectErrorForField(body, 'amount', validationMessages.insufficientBalance);
  });

  test('reset endpoint restores the original balance and deterministic transaction list', async ({
    apiClient,
    createTransferData,
    standardUser,
  }) => {
    await apiClient.login(standardUser);
    await apiClient.createTransfer(
      createTransferData({ amount: 125, description: 'Before reset' }),
    );

    const resetBody = await apiClient.resetTestData();
    await apiClient.login(standardUser);
    const accountAfterReset = await apiClient.getAccount();
    const transactionsAfterReset = await apiClient.getTransactions();

    expect(resetBody.message).toBe('QA Bank demo data reset.');
    expect(resetBody.account.balance).toBe(standardUser.initialBalance);
    expect(accountAfterReset.balance).toBe(standardUser.initialBalance);
    expect(transactionsAfterReset.transactions).toHaveLength(initialTransactionCount);
  });
});
