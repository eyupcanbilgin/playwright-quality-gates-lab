import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import { store } from '../services/store';
import { normalizeTransferRequest, validateTransfer } from '../services/validation';

export const transfersRouter = Router();

transfersRouter.post('/transfers', requireAuth, (request, response) => {
  const user = request.user;
  const account = user ? store.findAccountByUserId(user.id) : undefined;

  if (!user || !account) {
    response.status(404).json({
      message: 'Account not found.',
      errors: [{ field: 'account', message: 'No demo account exists for this user.' }],
    });
    return;
  }

  const transfer = normalizeTransferRequest(request.body);
  const recipient = store.findRecipient(transfer.recipientAccountNo.trim());
  const errors = validateTransfer(transfer, account, Boolean(recipient));

  if (errors.length > 0) {
    const onlyInsufficientBalance =
      errors.length === 1 &&
      errors.some(
        (error) =>
          error.field === 'amount' &&
          error.message === 'Transfer amount exceeds available balance.',
      );

    response.status(onlyInsufficientBalance ? 422 : 400).json({
      message: onlyInsufficientBalance ? 'Insufficient balance.' : 'Validation failed.',
      errors,
    });
    return;
  }

  const transaction = store.createTransfer(user, {
    ...transfer,
    recipientAccountNo: transfer.recipientAccountNo.trim(),
    description: transfer.description.trim(),
  });
  const updatedAccount = store.findAccountByUserId(user.id);

  response.status(201).json({
    transaction,
    account: updatedAccount,
  });
});
