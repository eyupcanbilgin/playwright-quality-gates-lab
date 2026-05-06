import type { Account, AppState, DemoUser, Recipient, Transaction } from '../types/domain';

export const appVersion = '1.0.0';

export const deterministicClock = {
  resetAt: '2026-01-01T09:00:00.000Z',
  sessionExpiresAt: '2026-01-01T17:00:00.000Z',
} as const;

export const standardDemoUser: DemoUser = {
  id: 'user-1001',
  username: 'test.user',
  password: 'Password123!',
  fullName: 'Test User',
  status: 'active',
  accountId: 'acc-1001',
};

export const lockedDemoUser: DemoUser = {
  id: 'user-1002',
  username: 'locked.user',
  password: 'Password123!',
  fullName: 'Locked Demo User',
  status: 'locked',
  accountId: 'acc-1002',
};

export const demoRecipient: Recipient = {
  name: 'Ayse Demo',
  accountNo: 'QA-ACC-2002',
};

const standardAccount: Account = {
  id: 'acc-1001',
  ownerId: standardDemoUser.id,
  ownerName: standardDemoUser.fullName,
  accountNo: 'QA-ACC-1001',
  currency: 'TRY',
  balance: 5000,
};

const lockedAccount: Account = {
  id: 'acc-1002',
  ownerId: lockedDemoUser.id,
  ownerName: lockedDemoUser.fullName,
  accountNo: 'QA-ACC-1002',
  currency: 'TRY',
  balance: 1500,
};

const openingTransaction: Transaction = {
  id: 'txn-opening-1001',
  type: 'opening-balance',
  accountNo: standardAccount.accountNo,
  recipientName: standardAccount.ownerName,
  recipientAccountNo: standardAccount.accountNo,
  amount: 5000,
  currency: 'TRY',
  description: 'Deterministic opening balance for QA Bank demo data',
  createdAt: deterministicClock.resetAt,
  balanceAfter: 5000,
};

export function createInitialState(): AppState {
  return {
    users: structuredClone([standardDemoUser, lockedDemoUser]),
    accounts: structuredClone([standardAccount, lockedAccount]),
    recipients: structuredClone([demoRecipient]),
    transactions: structuredClone([openingTransaction]),
    sessions: [],
    transferSequence: 1,
  };
}
