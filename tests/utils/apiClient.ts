import type { APIRequestContext, APIResponse } from '@playwright/test';
import type {
  Account,
  ApiErrorResponse,
  HealthResponse,
  LoginSuccessResponse,
  Transaction,
  TransferRequest,
} from '../../src/server/types/domain';

interface TransactionsResponse {
  transactions: Transaction[];
}

interface TransferResponse {
  transaction: Transaction;
  account: Account;
}

interface ResetResponse {
  message: string;
  account: Account;
  transactionCount: number;
}

interface Credentials {
  username: string;
  password: string;
}

export class ApiClient {
  private token: string | undefined;

  constructor(private readonly request: APIRequestContext) {}

  async resetTestData(): Promise<ResetResponse> {
    const response = await this.request.post('/api/test/reset');
    this.token = undefined;

    if (!response.ok()) {
      throw new Error(`Reset endpoint failed with status ${response.status()}.`);
    }

    return response.json() as Promise<ResetResponse>;
  }

  async healthRaw(): Promise<APIResponse> {
    return this.request.get('/api/health');
  }

  async health(): Promise<HealthResponse> {
    const response = await this.healthRaw();
    await ensureOk(response, 'Health request');
    return response.json() as Promise<HealthResponse>;
  }

  async loginRaw(credentials: Credentials): Promise<APIResponse> {
    return this.request.post('/api/auth/login', {
      data: credentials,
    });
  }

  async login(credentials: Credentials): Promise<LoginSuccessResponse> {
    const response = await this.loginRaw(credentials);
    await ensureOk(response, 'Login request');
    const body = (await response.json()) as LoginSuccessResponse;
    this.token = body.session.token;
    return body;
  }

  async getAccountRaw(): Promise<APIResponse> {
    return this.request.get('/api/accounts/me', {
      headers: this.authHeaders(),
    });
  }

  async getAccount(): Promise<Account> {
    const response = await this.getAccountRaw();
    await ensureOk(response, 'Account request');
    return response.json() as Promise<Account>;
  }

  async getTransactionsRaw(): Promise<APIResponse> {
    return this.request.get('/api/transactions', {
      headers: this.authHeaders(),
    });
  }

  async getTransactions(): Promise<TransactionsResponse> {
    const response = await this.getTransactionsRaw();
    await ensureOk(response, 'Transactions request');
    return response.json() as Promise<TransactionsResponse>;
  }

  async createTransferRaw(transfer: TransferRequest): Promise<APIResponse> {
    return this.request.post('/api/transfers', {
      headers: this.authHeaders(),
      data: transfer,
    });
  }

  async createTransfer(transfer: TransferRequest): Promise<TransferResponse> {
    const response = await this.createTransferRaw(transfer);
    await ensureOk(response, 'Transfer request');
    return response.json() as Promise<TransferResponse>;
  }

  async parseError(response: APIResponse): Promise<ApiErrorResponse> {
    return response.json() as Promise<ApiErrorResponse>;
  }

  private authHeaders(): Record<string, string> {
    if (!this.token) {
      throw new Error(
        'ApiClient is not authenticated. Call login() before authenticated requests.',
      );
    }

    return {
      Authorization: `Bearer ${this.token}`,
    };
  }
}

async function ensureOk(response: APIResponse, label: string): Promise<void> {
  if (response.ok()) {
    return;
  }

  throw new Error(`${label} failed with status ${response.status()}: ${await response.text()}`);
}
