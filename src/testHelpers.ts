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

export function eventData(app: Express, db: Db,
    overrides: Partial<{
        code: string;
        name: string;
        venue: string;
        category: string;
        date_time: string;
        price: number;
        seats_available: number;
    }> = {}
) {
    const event = {
        code: 'EVT001',
        name: 'Tech Conference',
        venue: 'Kochi',
        category: 'Technology',
        date_time: new Date(Date.now() + 7 * 86400000).toISOString(),
        price: 500,
        seats_available: 100,
        ...overrides
    };

    const result = db.prepare(`
        INSERT INTO events
        (code, name, venue, category, date_time, price, seats_available)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
        event.code,
        event.name,
        event.venue,
        event.category,
        event.date_time,
        event.price,
        event.seats_available
    );

    return {
        ...event,
        id: Number(result.lastInsertRowid)
    };
}