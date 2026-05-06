export const standardUser = {
  username: 'test.user',
  password: 'Password123!',
  fullName: 'Test User',
  accountNo: 'QA-ACC-1001',
  initialBalance: 5000,
} as const;

export const lockedUser = {
  username: 'locked.user',
  password: 'Password123!',
} as const;

export const invalidUser = {
  username: 'test.user',
  password: 'WrongPassword123!',
} as const;
