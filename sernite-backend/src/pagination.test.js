import test from 'node:test';
import assert from 'node:assert/strict';
import { buildListFilter, escapeRegex, parseListOptions } from './pagination.js';

test('pagination defaults to the first ten rows', () => {
  assert.deepEqual(parseListOptions(), {
    page: 1,
    limit: 10,
    skip: 0,
    search: '',
    status: '',
  });
});

test('pagination bounds page size and normalizes filters', () => {
  assert.deepEqual(parseListOptions({ page: '3', limit: '25', q: '  Sernite  ', status: 'NEW' }), {
    page: 3,
    limit: 25,
    skip: 50,
    search: 'Sernite',
    status: 'new',
  });
});

test('pagination rejects invalid bounds and escapes search patterns', () => {
  assert.throws(() => parseListOptions({ page: '0' }), { status: 400 });
  assert.throws(() => parseListOptions({ limit: '101' }), { status: 400 });
  assert.equal(escapeRegex('a.b[1]'), 'a\\.b\\[1\\]');
});

test('admin list filters only allow known status values and combine visibility with search', () => {
  assert.deepEqual(buildListFilter({ kind: 'blog' }, { status: 'draft', search: '' }), { published: false });
  assert.deepEqual(buildListFilter({ kind: 'project', base: { published: true }, fields: ['title'] }, { status: 'featured', search: 'a.b' }), {
    published: true,
    featured: true,
    $and: [
      { $or: [{ published: true }, { published: { $exists: false } }] },
      { $or: [{ title: /a\.b/i }] },
    ],
  });
  assert.throws(() => buildListFilter({ statuses: ['new', 'closed'] }, { status: 'unknown', search: '' }), { status: 400 });
});
