import test from 'node:test';
import assert from 'node:assert/strict';
import { Career, Project, Testimonial } from './models.js';
import { buildListFilter } from './pagination.js';
import { trustedFilter } from './queryFilters.js';

test('trusted server filters preserve nested Mongo operators during Mongoose sanitization', () => {
  const projectFilter = trustedFilter({
    $or: [{ published: true }, { published: { $exists: false } }],
  });
  const projectQuery = Project.find(projectFilter).setOptions({ sanitizeFilter: true });
  projectQuery._castConditions();
  assert.equal(projectQuery.error(), undefined);
  assert.equal(projectQuery.getFilter().$or[1].published.$exists, false);

  const testimonialQuery = Testimonial.countDocuments(trustedFilter({
    $or: [{ published: true }, { published: { $exists: false } }],
  })).setOptions({ sanitizeFilter: true });
  testimonialQuery._castConditions();
  assert.equal(testimonialQuery.error(), undefined);
  assert.equal(testimonialQuery.getFilter().$or[1].published.$exists, false);

  const careerFilter = trustedFilter({
    open: true,
    isDemo: { $ne: true },
    title: { $not: /^\[sample\]/i },
  });
  const careerQuery = Career.find(careerFilter).setOptions({ sanitizeFilter: true });
  careerQuery._castConditions();
  assert.equal(careerQuery.error(), undefined);
  assert.equal(careerQuery.getFilter().title.$not.source, '^\\[sample\\]');

  const careerSearch = trustedFilter(buildListFilter({
    base: careerFilter,
    fields: ['title'],
    kind: 'career',
  }, { search: 'Cloud', status: '' }));
  const searchQuery = Career.find(careerSearch).setOptions({ sanitizeFilter: true });
  searchQuery._castConditions();
  assert.equal(searchQuery.error(), undefined);
});
