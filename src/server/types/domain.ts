export type UserStatus = 'active' | 'locked';

export interface DemoUser {
  id: string;
  username: string;
  password: string;
  fullName: string;
  status: UserStatus;
  accountId: string;
}

export interface Account {
  id: string;
  ownerId: string;
  ownerName: string;
  accountNo: string;
  currency: 'TRY';
  balance: number;
}

export interface Recipient {
  name: string;
  accountNo: string;
}

export type TransactionType = 'opening-balance' | 'transfer';

export interface Transaction {
  id: string;
  type: TransactionType;
  accountNo: string;
  recipientName: string;
  recipientAccountNo: string;
  amount: number;
  currency: 'TRY';
  description: string;
  createdAt: string;
  balanceAfter: number;
}

export interface TransferRequest {
  recipientAccountNo: string;
  amount: number;
  description: string;
}

export interface FieldError {
  field: string;
  message: string;
}

export interface ApiErrorResponse {
  message: string;
  errors: FieldError[];
}

export interface Session {
  token: string;
  userId: string;
  expiresAt: string;
}

export interface LoginSuccessResponse {
  session: Session;
  user: {
    id: string;
    username: string;
    fullName: string;
  };
}

export interface HealthResponse {
  status: 'ok';
  appName: 'QA Bank';
  version: string;
  timestamp: string;
}

export interface AppState {
  users: DemoUser[];
  accounts: Account[];
  recipients: Recipient[];
  transactions: Transaction[];
  sessions: Session[];
  transferSequence: number;
}
