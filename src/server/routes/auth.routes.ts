import { Router } from 'express';
import { store } from '../services/store';

export const authRouter = Router();

authRouter.post('/auth/login', (request, response) => {
  const body = isRecord(request.body) ? request.body : {};
  const username = typeof body.username === 'string' ? body.username.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const user = store.findUserByUsername(username);

  if (!user || user.password !== password) {
    response.status(401).json({
      message: 'Invalid username or password.',
      errors: [{ field: 'credentials', message: 'The supplied credentials are not valid.' }],
    });
    return;
  }

  if (user.status === 'locked') {
    response.status(423).json({
      message: 'User account is locked.',
      errors: [{ field: 'username', message: 'This demo user is locked.' }],
    });
    return;
  }

  const session = store.createSession(user);

  response.status(200).json({
    session,
    user: {
      id: user.id,
      username: user.username,
      fullName: user.fullName,
    },
  });
});

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
