export const demoRecipient = {
  name: 'Ayse Demo',
  accountNo: 'QA-ACC-2002',
} as const;

export const validationMessages = {
  emptyRecipient: 'Recipient account number is required.',
  invalidAmount: 'Transfer amount must be greater than 0.',
  insufficientBalance: 'Transfer amount exceeds available balance.',
  invalidCredentials: 'Invalid username or password.',
} as const;

export const initialTransactionCount = 1;
