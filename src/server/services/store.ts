import { createInitialState, deterministicClock } from '../data/seedData';
import type {
  Account,
  AppState,
  DemoUser,
  Recipient,
  Session,
  Transaction,
  TransferRequest,
} from '../types/domain';

export class InMemoryStore {
  private state: AppState = createInitialState();

  reset(): AppState {
    this.state = createInitialState();
    return this.snapshot();
  }

  snapshot(): AppState {
    return structuredClone(this.state);
  }

  findUserByUsername(username: string): DemoUser | undefined {
    return this.state.users.find((user) => user.username === username);
  }

  findAccountByUserId(userId: string): Account | undefined {
    return this.state.accounts.find((account) => account.ownerId === userId);
  }

  findRecipient(accountNo: string): Recipient | undefined {
    return this.state.recipients.find((recipient) => recipient.accountNo === accountNo);
  }

  createSession(user: DemoUser): Session {
    const existingSession = this.state.sessions.find((session) => session.userId === user.id);

    if (existingSession) {
      return existingSession;
    }

    const session: Session = {
      token: `qa-bank-demo-token-${user.id}`,
      userId: user.id,
      expiresAt: deterministicClock.sessionExpiresAt,
    };

    this.state.sessions.push(session);
    return session;
  }

  findUserByToken(token: string): DemoUser | undefined {
    const session = this.state.sessions.find((candidate) => candidate.token === token);

    if (!session) {
      return undefined;
    }

    return this.state.users.find((user) => user.id === session.userId);
  }

  getTransactionsForAccount(accountNo: string): Transaction[] {
    return this.state.transactions.filter((transaction) => transaction.accountNo === accountNo);
  }

  createTransfer(user: DemoUser, transfer: TransferRequest): Transaction {
    const account = this.findAccountByUserId(user.id);
    const recipient = this.findRecipient(transfer.recipientAccountNo);

    if (!account || !recipient) {
      throw new Error('Transfer creation called with invalid account or recipient.');
    }

    const normalizedAmount = roundCurrency(transfer.amount);
    account.balance = roundCurrency(account.balance - normalizedAmount);

    const transaction: Transaction = {
      id: `txn-transfer-${String(this.state.transferSequence).padStart(4, '0')}`,
      type: 'transfer',
      accountNo: account.accountNo,
      recipientName: recipient.name,
      recipientAccountNo: recipient.accountNo,
      amount: -normalizedAmount,
      currency: account.currency,
      description: transfer.description.trim(),
      createdAt: `2026-01-01T09:${String(this.state.transferSequence).padStart(2, '0')}:00.000Z`,
      balanceAfter: account.balance,
    };

    this.state.transferSequence += 1;
    this.state.transactions.unshift(transaction);
    return structuredClone(transaction);
  }
}

export function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

export const store = new InMemoryStore();
