import { Router } from 'express';
import { appVersion } from '../data/seedData';
import type { HealthResponse } from '../types/domain';

export const healthRouter = Router();

healthRouter.get('/health', (_request, response) => {
  const payload: HealthResponse = {
    status: 'ok',
    appName: 'QA Bank',
    version: appVersion,
    timestamp: new Date().toISOString(),
  };

  response.status(200).json(payload);
});
