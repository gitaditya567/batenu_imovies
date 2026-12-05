import request from 'supertest';
import { createApp } from '../src/app.js';

const app = createApp();

describe('API (no database needed)', () => {
  test('GET /api/health', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  test('rejects invalid registration before touching the database', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'A', email: 'nope', password: '1' });
    expect(res.status).toBe(400);
    expect(res.body.details.map((d) => d.field)).toEqual(expect.arrayContaining(['name', 'email', 'password']));
  });

  test('protected routes require login', async () => {
    const res = await request(app).get('/api/me/favorites');
    expect(res.status).toBe(401);
  });

  test('unknown routes return 404 JSON', async () => {
    const res = await request(app).get('/api/nao-existe');
    expect(res.status).toBe(404);
  });
});
