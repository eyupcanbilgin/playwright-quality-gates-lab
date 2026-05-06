import type { NextFunction, Request, Response } from 'express';
import { store } from '../services/store';
import type { DemoUser } from '../types/domain';

declare module 'express-serve-static-core' {
  interface Request {
    user?: DemoUser;
  }
}

export function requireAuth(request: Request, response: Response, next: NextFunction): void {
  const header = request.header('authorization');
  const token = header?.startsWith('Bearer ') ? header.slice('Bearer '.length) : undefined;

  if (!token) {
    response.status(401).json({
      message: 'Authentication required.',
      errors: [{ field: 'authorization', message: 'Bearer token is required.' }],
    });
    return;
  }

  const user = store.findUserByToken(token);

  if (!user) {
    response.status(401).json({
      message: 'Invalid session.',
      errors: [
        { field: 'authorization', message: 'Bearer token is invalid for this demo session.' },
      ],
    });
    return;
  }

  request.user = user;
  next();
}
