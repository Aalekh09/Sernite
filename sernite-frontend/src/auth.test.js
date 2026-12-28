import test from 'node:test';
import assert from 'node:assert/strict';
import { api } from './auth.js';

test('failed sign-in reports its error without redirecting an existing session', async () => {
  const saved = ['localStorage', 'window', 'fetch'].map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]);
  const values = new Map([['token', 'expired-token'], ['role', 'user']]);
  let redirect;
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: (key) => values.get(key) ?? null, removeItem: (key) => values.delete(key) },
  });
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: { location: { assign: (path) => { redirect = path; } } },
  });
  Object.defineProperty(globalThis, 'fetch', {
    configurable: true,
    value: async () => new Response(JSON.stringify({ message: 'Wrong email or password' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    }),
  });

  try {
    await assert.rejects(api('auth/login', 'POST', { email: 'person@example.com', password: 'bad-password' }), {
      message: 'Wrong email or password',
    });
    assert.equal(redirect, undefined);
    assert.equal(values.get('token'), 'expired-token');
  } finally {
    for (const [key, descriptor] of saved) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});
