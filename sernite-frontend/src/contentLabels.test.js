import test from 'node:test';
import assert from 'node:assert/strict';
import { isIllustrativeSample } from './contentLabels.js';

test('demo content remains visibly labeled when older database records lack the flag', () => {
  assert.equal(isIllustrativeSample({ title: '[Sample] Old project' }), true);
  assert.equal(isIllustrativeSample({ title: 'Retail Inventory Operations Dashboard', isDemo: true }), true);
  assert.equal(isIllustrativeSample({ name: 'Sample reviewer — Alex' }), true);
  assert.equal(isIllustrativeSample({ name: 'Sample inquiry — Avery Example' }), true);
  assert.equal(isIllustrativeSample({ title: 'Real project', isDemo: false }), false);
});
