import request from 'supertest';
import type { Express } from 'express';
import type { Db } from './db.js';

const DEFAULT_PASSWORD = 'Ab12!@';

export async function registerAndLogin(
  app: Express,
  db: Db,
  options: { email?: string; role?: 'user' | 'admin' } = {},
): Promise<string> {
  const { email = 'user@example.com', role = 'user' } = options;

  const registerRes = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Test User', email, password: DEFAULT_PASSWORD });
  if (registerRes.status !== 201) {
    throw new Error(`registerAndLogin: register returned ${registerRes.status}`);
  }

  if (role === 'admin') {
    db.prepare('UPDATE users SET role = ? WHERE email = ?').run(role, email);
  }

  const loginRes = await request(app)
    .post('/api/auth/login')
    .send({ email, password: DEFAULT_PASSWORD });
  if (loginRes.status !== 200) {
    throw new Error(`registerAndLogin: login returned ${loginRes.status}`);
  }
  return loginRes.body.token;
}