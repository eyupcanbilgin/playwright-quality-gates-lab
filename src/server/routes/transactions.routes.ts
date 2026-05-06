import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import { store } from '../services/store';

export const transactionsRouter = Router();

transactionsRouter.get('/transactions', requireAuth, (request, response) => {
  const account = request.user ? store.findAccountByUserId(request.user.id) : undefined;

  if (!account) {
    response.status(404).json({
      message: 'Account not found.',
      errors: [{ field: 'account', message: 'No demo account exists for this user.' }],
    });
    return;
  }

  response.status(200).json({
    transactions: store.getTransactionsForAccount(account.accountNo),
  });
});
