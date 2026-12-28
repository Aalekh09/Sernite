import test from 'node:test';
import assert from 'node:assert/strict';
import { estimateReadingMinutes, parseArticleContent } from './blogContent.js';

test('article content is grouped into safe headings, paragraphs, and lists', () => {
  assert.deepEqual(parseArticleContent('## Start here\nA useful first paragraph.\n\n- Measure the work\n- Review the result'), [
    { type: 'heading', text: 'Start here' },
    { type: 'paragraph', text: 'A useful first paragraph.' },
    { type: 'list', items: ['Measure the work', 'Review the result'] },
  ]);
});

test('reading time is at least one minute and grows with article length', () => {
  assert.equal(estimateReadingMinutes(''), 1);
  assert.equal(estimateReadingMinutes(Array(221).fill('word').join(' ')), 2);
});
