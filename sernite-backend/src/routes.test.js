import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { once } from 'node:events';

process.env.JWT_SECRET = 'test-only-secret-for-route-contracts';
const { default: routes } = await import('./routes.js');

test('career applications reject anonymous submissions before reaching persistence', async () => {
  const app = express();
  app.use(express.json());
  app.use('/api', routes);
  const server = app.listen(0);
  await once(server, 'listening');

  try {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/applications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ career: '507f1f77bcf86cd799439011', name: 'Test applicant' }),
    });
    assert.equal(response.status, 401);
    assert.deepEqual(await response.json(), { message: 'Please log in' });
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
});

test('consultation request lists require their respective authentication', async () => {
  const app = express();
  app.use(express.json());
  app.use('/api', routes);
  const server = app.listen(0);
  await once(server, 'listening');

  try {
    const base = `http://127.0.0.1:${server.address().port}/api/meeting-requests`;
    const ownerList = await fetch(`${base}/mine`);
    const adminList = await fetch(base);
    assert.equal(ownerList.status, 401);
    assert.equal(adminList.status, 401);
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
});
