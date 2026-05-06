import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { accountsRouter } from './routes/accounts.routes';
import { authRouter } from './routes/auth.routes';
import { healthRouter } from './routes/health.routes';
import { testRouter } from './routes/test.routes';
import { transactionsRouter } from './routes/transactions.routes';
import { transfersRouter } from './routes/transfers.routes';

const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);
const publicDirectory = path.resolve(currentDirectory, '../app/public');

export function createApp(): express.Express {
  const app = express();

  app.use(express.json());
  app.use('/api', healthRouter);
  app.use('/api', authRouter);
  app.use('/api', accountsRouter);
  app.use('/api', transactionsRouter);
  app.use('/api', transfersRouter);
  app.use('/api', testRouter);
  app.use(express.static(publicDirectory));

  return app;
}

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? '127.0.0.1';

createApp().listen(port, host, () => {
  console.log(`QA Bank demo app is running at http://${host}:${port}`);
});
