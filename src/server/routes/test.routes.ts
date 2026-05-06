import { Router } from 'express';
import { store } from '../services/store';

export const testRouter = Router();

testRouter.post('/test/reset', (_request, response) => {
  const state = store.reset();
  const standardAccount = state.accounts.find((account) => account.accountNo === 'QA-ACC-1001');

  response.status(200).json({
    message: 'QA Bank demo data reset.',
    account: standardAccount,
    transactionCount: state.transactions.length,
  });
});
