interface ApiErrorResponse {
  message: string;
  errors: Array<{
    field: string;
    message: string;
  }>;
}

interface Account {
  ownerName: string;
  accountNo: string;
  balance: number;
  currency: string;
}

interface Session {
  token: string;
  expiresAt: string;
}

interface LoginResponse {
  session: Session;
  user: {
    fullName: string;
    username: string;
  };
}

interface Transaction {
  id: string;
  recipientName: string;
  recipientAccountNo: string;
  amount: number;
  currency: string;
  description: string;
  createdAt: string;
  balanceAfter: number;
}

interface TransactionsResponse {
  transactions: Transaction[];
}

interface TransferSuccessResponse {
  transaction: Transaction;
  account: Account;
}

type ApiResult<T> =
  | {
      ok: true;
      status: number;
      body: T;
    }
  | {
      ok: false;
      status: number;
      body: ApiErrorResponse;
    };

const tokenStorageKey = 'qa-bank-demo-token';

const loginView = getElement<HTMLElement>('login-view');
const dashboardView = getElement<HTMLElement>('dashboard-view');
const loginForm = getElement<HTMLFormElement>('login-form');
const loginAlert = getElement<HTMLElement>('login-alert');
const transferForm = getElement<HTMLFormElement>('transfer-form');
const transferAlert = getElement<HTMLElement>('transfer-alert');
const logoutButton = getElement<HTMLButtonElement>('logout-button');

const usernameInput = getElement<HTMLInputElement>('username');
const passwordInput = getElement<HTMLInputElement>('password');
const recipientAccountInput = getElement<HTMLInputElement>('recipient-account');
const amountInput = getElement<HTMLInputElement>('amount');
const descriptionInput = getElement<HTMLTextAreaElement>('description');

const accountOwner = getByTestId('account-owner');
const accountNumber = getByTestId('account-number');
const accountBalance = getByTestId('account-balance');
const transactionCount = getByTestId('transaction-count');
const transactionsList = getElement<HTMLUListElement>('transactions-list');

loginForm.addEventListener('submit', (event) => {
  event.preventDefault();
  void login();
});

transferForm.addEventListener('submit', (event) => {
  event.preventDefault();
  void submitTransfer();
});

logoutButton.addEventListener('click', () => {
  sessionStorage.removeItem(tokenStorageKey);
  showLogin();
});

void restoreSession();

async function restoreSession(): Promise<void> {
  const token = sessionStorage.getItem(tokenStorageKey);

  if (!token) {
    showLogin();
    return;
  }

  const rendered = await renderDashboard(token);

  if (!rendered) {
    sessionStorage.removeItem(tokenStorageKey);
    showLogin();
  }
}

async function login(): Promise<void> {
  hideAlert(loginAlert);

  const response = await requestJson<LoginResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      username: usernameInput.value,
      password: passwordInput.value,
    }),
  });

  if (!response.ok) {
    showAlert(loginAlert, formatError(response.body), 'error');
    return;
  }

  sessionStorage.setItem(tokenStorageKey, response.body.session.token);
  await renderDashboard(response.body.session.token);
}

async function submitTransfer(): Promise<void> {
  hideAlert(transferAlert);
  const token = sessionStorage.getItem(tokenStorageKey);

  if (!token) {
    showLogin();
    return;
  }

  const response = await requestJson<TransferSuccessResponse>('/api/transfers', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({
      recipientAccountNo: recipientAccountInput.value,
      amount: Number(amountInput.value),
      description: descriptionInput.value,
    }),
  });

  if (!response.ok) {
    showAlert(transferAlert, formatError(response.body), 'error');
    return;
  }

  transferForm.reset();
  showAlert(transferAlert, `Transfer created: ${response.body.transaction.description}`, 'success');
  await renderDashboard(token);
}

async function renderDashboard(token: string): Promise<boolean> {
  const [accountResponse, transactionsResponse] = await Promise.all([
    requestJson<Account>('/api/accounts/me', {
      headers: authHeaders(token),
    }),
    requestJson<TransactionsResponse>('/api/transactions', {
      headers: authHeaders(token),
    }),
  ]);

  if (!accountResponse.ok || !transactionsResponse.ok) {
    return false;
  }

  accountOwner.textContent = accountResponse.body.ownerName;
  accountNumber.textContent = accountResponse.body.accountNo;
  accountBalance.textContent = formatMoney(
    accountResponse.body.balance,
    accountResponse.body.currency,
  );
  renderTransactions(transactionsResponse.body.transactions);
  showDashboard();
  return true;
}

function renderTransactions(transactions: Transaction[]): void {
  transactionCount.textContent = String(transactions.length);
  transactionsList.replaceChildren();

  for (const transaction of transactions) {
    const item = document.createElement('li');
    item.className = 'transaction-item';
    item.dataset.testid = `transaction-${transaction.id}`;

    const summary = document.createElement('div');
    const title = document.createElement('p');
    title.className = 'transaction-title';
    title.textContent = transaction.description;

    const meta = document.createElement('p');
    meta.className = 'transaction-meta';
    meta.textContent = `${transaction.recipientName} | ${transaction.recipientAccountNo}`;

    const date = document.createElement('p');
    date.className = 'transaction-meta';
    date.textContent = new Date(transaction.createdAt).toLocaleString('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });

    const amount = document.createElement('p');
    amount.className = 'transaction-amount';
    amount.textContent = formatMoney(transaction.amount, transaction.currency);

    summary.append(title, meta, date);
    item.append(summary, amount);
    transactionsList.append(item);
  }
}

async function requestJson<T>(url: string, init: RequestInit = {}): Promise<ApiResult<T>> {
  const response = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init.headers,
    },
  });
  const body = (await response.json()) as T | ApiErrorResponse;

  if (!response.ok) {
    return {
      ok: false,
      status: response.status,
      body: body as ApiErrorResponse,
    };
  }

  return {
    ok: true,
    status: response.status,
    body: body as T,
  };
}

function authHeaders(token: string): Record<string, string> {
  return {
    Authorization: `Bearer ${token}`,
  };
}

function showLogin(): void {
  dashboardView.hidden = true;
  loginView.hidden = false;
  hideAlert(transferAlert);
}

function showDashboard(): void {
  loginView.hidden = true;
  dashboardView.hidden = false;
  hideAlert(loginAlert);
}

function showAlert(element: HTMLElement, message: string, variant: 'error' | 'success'): void {
  element.textContent = message;
  element.className = `alert alert-${variant}`;
  element.hidden = false;
}

function hideAlert(element: HTMLElement): void {
  element.textContent = '';
  element.hidden = true;
}

function formatError(error: ApiErrorResponse): string {
  const fieldMessages = error.errors.map((fieldError) => fieldError.message);
  return [error.message, ...fieldMessages].join(' ');
}

function formatMoney(amount: number, currency: string): string {
  return `${currency} ${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function getByTestId(testId: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(`[data-testid="${testId}"]`);

  if (!element) {
    throw new Error(`Missing element with data-testid="${testId}"`);
  }

  return element;
}

function getElement<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);

  if (!element) {
    throw new Error(`Missing element with id="${id}"`);
  }

  return element as T;
}
