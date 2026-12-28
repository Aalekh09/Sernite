import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { once } from 'node:events';
import * as M from './models.js';
import { sign } from './auth.js';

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

test('admin stats returns all dashboard counts with legacy testimonials', async () => {
  const methods = [
    [M.Admin, 'findById'],
    [M.User, 'countDocuments'],
    [M.Contact, 'countDocuments'],
    [M.Contact, 'aggregate'],
    [M.Inquiry, 'countDocuments'],
    [M.Inquiry, 'aggregate'],
    [M.Blog, 'countDocuments'],
    [M.Project, 'countDocuments'],
    [M.Testimonial, 'countDocuments'],
    [M.Application, 'countDocuments'],
    [M.MeetingRequest, 'countDocuments'],
  ];
  const originals = methods.map(([Model, method]) => [Model, method, Model[method]]);
  const setCount = (Model, count) => { Model.countDocuments = async () => count; };
  M.Admin.findById = async (id) => ({ id, _id: id, name: 'Admin', email: 'admin@example.com' });
  setCount(M.User, 1);
  setCount(M.Contact, 2);
  setCount(M.Inquiry, 3);
  setCount(M.Blog, 4);
  setCount(M.Project, 5);
  M.Testimonial.countDocuments = async (filter) => {
    const query = M.Testimonial.find(filter).setOptions({ sanitizeFilter: true });
    query._castConditions();
    if (query.error()) throw query.error();
    return 6;
  };
  setCount(M.Application, 7);
  setCount(M.MeetingRequest, 8);
  M.Contact.aggregate = async () => [{ _id: 'new', count: 2 }];
  M.Inquiry.aggregate = async () => [{ _id: 'new', count: 3 }];

  const app = express();
  app.use('/api', routes);
  const server = app.listen(0);
  await once(server, 'listening');

  try {
    const token = sign({ _id: '507f1f77bcf86cd799439011' }, 'admin');
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/admin/stats`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      User: 1,
      Contact: 2,
      Inquiry: 3,
      Blog: 4,
      Project: 5,
      Testimonial: 6,
      Application: 7,
      MeetingRequest: 8,
      Inbox: {
        contacts: { new: 2, 'in-progress': 0, closed: 0 },
        inquiries: { new: 3, 'in-progress': 0, quoted: 0, closed: 0 },
      },
    });
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    for (const [Model, method, original] of originals) Model[method] = original;
  }
});
