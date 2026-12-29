import test from 'node:test';
import assert from 'node:assert/strict';
import { searchLocalContent } from './searchContent.js';

const records = [
  { type: 'Service', title: 'Cloud Computing', searchableText: 'infrastructure operations' },
  { type: 'Industry', title: 'Retail & commerce', searchableText: 'inventory customer journeys' },
  { type: 'Case study', title: 'Retail stock visibility', searchableText: 'illustrative scenario inventory' },
];

test('local site search matches every query term without case sensitivity', () => {
  assert.deepEqual(
    searchLocalContent('STOCK retail', records).map((result) => result.title),
    ['Retail stock visibility'],
  );
});

test('local site search returns no results for blank or incomplete queries', () => {
  assert.deepEqual(searchLocalContent('  ', records), []);
  assert.deepEqual(searchLocalContent('r', records), []);
  assert.deepEqual(searchLocalContent('retail cloud', records), []);
});
