import test from 'node:test';
import assert from 'node:assert/strict';
import { Inquiry, MeetingRequest, Testimonial } from './models.js';

test('consultation requests require a calendar date, preferred time, and timezone', async () => {
  const valid = new MeetingRequest({
    name: 'A User',
    email: 'user@example.com',
    preferredDate: '2026-03-20',
    preferredTime: '10:30',
    timezone: 'Asia/Kolkata',
  });
  await valid.validate();
  assert.equal(valid.status, 'requested');

  const invalid = new MeetingRequest({
    name: 'A User',
    email: 'user@example.com',
    preferredDate: '2026-02-31',
    preferredTime: '10:30',
    timezone: 'Asia/Kolkata',
  });
  await assert.rejects(invalid.validate(), (error) => Boolean(error.errors.preferredDate));
});

test('shared inquiry resources require HTTPS and testimonials default to published', async () => {
  const inquiry = new Inquiry({
    name: 'A User',
    email: 'user@example.com',
    service: 'Web Development',
    details: 'A project brief.',
    sharedFiles: [{ label: 'Brief', url: 'http://example.com/brief' }],
  });
  await assert.rejects(inquiry.validate(), (error) => Boolean(error.errors['sharedFiles.0.url']));

  const testimonial = new Testimonial({ name: 'A Person', message: 'A testimonial.' });
  await testimonial.validate();
  assert.equal(testimonial.published, true);
});
