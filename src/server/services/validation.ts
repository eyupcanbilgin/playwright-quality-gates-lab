import { roundCurrency } from './store';
import type { Account, FieldError, TransferRequest } from '../types/domain';

export function normalizeTransferRequest(body: unknown): TransferRequest {
  const candidate = isRecord(body) ? body : {};
  const rawAmount = candidate.amount;

  return {
    recipientAccountNo:
      typeof candidate.recipientAccountNo === 'string' ? candidate.recipientAccountNo : '',
    amount:
      typeof rawAmount === 'number'
        ? rawAmount
        : typeof rawAmount === 'string'
          ? Number(rawAmount)
          : Number.NaN,
    description: typeof candidate.description === 'string' ? candidate.description : '',
  };
}

export function validateTransfer(
  transfer: TransferRequest,
  account: Account,
  recipientExists: boolean,
): FieldError[] {
  const errors: FieldError[] = [];
  const recipientAccountNo = transfer.recipientAccountNo.trim();
  const description = transfer.description.trim();
  const amount = roundCurrency(transfer.amount);

  if (!recipientAccountNo) {
    errors.push({
      field: 'recipientAccountNo',
      message: 'Recipient account number is required.',
    });
  } else if (!recipientExists) {
    errors.push({
      field: 'recipientAccountNo',
      message: 'Recipient account number is not registered in the demo data.',
    });
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    errors.push({
      field: 'amount',
      message: 'Transfer amount must be greater than 0.',
    });
  }

  if (!description) {
    errors.push({
      field: 'description',
      message: 'Transfer description is required.',
    });
  } else if (description.length < 3) {
    errors.push({
      field: 'description',
      message: 'Transfer description must be at least 3 characters.',
    });
  } else if (description.length > 120) {
    errors.push({
      field: 'description',
      message: 'Transfer description must be 120 characters or fewer.',
    });
  }

  if (Number.isFinite(amount) && amount > 0 && amount > account.balance) {
    errors.push({
      field: 'amount',
      message: 'Transfer amount exceeds available balance.',
    });
  }

  return errors;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
