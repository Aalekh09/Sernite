import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { rateLimit } from 'express-rate-limit';
import { createHash, randomBytes } from 'node:crypto';
import * as M from './models.js';
import { sign, requireRole, optionalAuth } from './auth.js';
import { buildListFilter, parseListOptions } from './pagination.js';
import { trustedFilter } from './queryFilters.js';
import { sendEmail, sendStatusEmail, sendSubmissionEmails } from './notifications.js';

const router = Router();
const admin = requireRole('admin');
const user = requireRole('user');
const authLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20 });
const formLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20 });
const pick = (body = {}, keys) => Object.fromEntries(keys.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));
const found = (res, doc) => (doc ? res.json(doc) : res.status(404).json({ message: 'Not found' }));
const newest = { createdAt: -1 };
const clientUrl = () => (process.env.CLIENT_URLS || process.env.CLIENT_URL || '').split(',')[0].trim();

function wantsPagination(req) {
  return ['page', 'limit', 'q', 'status'].some((key) => Object.hasOwn(req.query, key));
}

function visibleContentFilter(req, path, publicFilter) {
  if (req.account?.role === 'admin') return {};
  const filter = { ...publicFilter };
  if (path === 'careers') {
    filter.isDemo = { $ne: true };
    filter.title = { $not: /^\[sample\]/i };
  }
  return trustedFilter(filter);
}

function buildGlobalSearchFilter(base, fields, query) {
  return query.split(/\s+/).filter(Boolean).reduce(
    (filter, term) => buildListFilter({ base: filter, fields }, { search: term }),
    base,
  );
}

async function sendFormEmails(path, record) {
  let career;
  if (path === 'applications') career = await M.Career.findById(record.career).select('title');
  return sendSubmissionEmails({ kind: path, record, career, clientUrl: clientUrl() });
}

router.get('/health', (req, res) => res.json({ status: 'ok', database: 'connected' }));

router.post('/auth/register', authLimit, async (req, res) => {
  const { name, email, password } = req.body ?? {};
  if (typeof password !== 'string' || password.length < 8) return res.status(400).json({ message: 'Password needs 8+ characters' });
  const u = await M.User.create({ name, email, password: await bcrypt.hash(password, 12) });
  res.status(201).json({ token: sign(u, 'user'), user: { id: u.id, name: u.name, email: u.email, role: 'user' } });
});

const login = (Model, role) => async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') return res.status(400).json({ message: 'Email and password required' });
  const a = await Model.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!a || !(await bcrypt.compare(password, a.password))) return res.status(401).json({ message: 'Wrong email or password' });
  res.json({ token: sign(a, role), user: { id: a.id, name: a.name, email: a.email, role } });
};
router.post('/auth/login', authLimit, login(M.User, 'user'));
router.post('/auth/admin/login', authLimit, login(M.Admin, 'admin'));
router.get('/auth/me', optionalAuth, (req, res) => (req.account ? res.json(req.account) : res.status(401).json({ message: 'Please log in' })));

router.post('/auth/password-reset', authLimit, async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (!email) return res.status(400).json({ message: 'Email is required' });

  const account = await M.User.findOne({ email }).select('+passwordResetTokenHash +passwordResetExpires')
    || await M.Admin.findOne({ email }).select('+passwordResetTokenHash +passwordResetExpires');
  if (account) {
    const token = randomBytes(32).toString('hex');
    account.passwordResetTokenHash = createHash('sha256').update(token).digest('hex');
    account.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000);
    await account.save();
    const result = await sendEmail({
      to: account.email,
      subject: 'Reset your Sernite password',
      text: `Use this link within one hour to reset your password:\n\n${clientUrl()}/password-reset/${token}`,
    });
    if (result.status !== 'sent') {
      account.passwordResetTokenHash = undefined;
      account.passwordResetExpires = undefined;
      await account.save();
      console.error(`Password reset email not sent (${result.status}); configure SMTP to enable password recovery.`);
    }
  }
  res.json({ message: 'If an account exists for that email, a password reset link will be sent.' });
});

router.post('/auth/password-reset/:token', authLimit, async (req, res) => {
  const password = req.body?.password;
  if (typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({ message: 'Password needs 8+ characters' });
  }
  const tokenHash = createHash('sha256').update(req.params.token).digest('hex');
  const criteria = trustedFilter({ passwordResetTokenHash: tokenHash, passwordResetExpires: { $gt: new Date() } });
  const account = await M.User.findOne(criteria).select('+passwordResetTokenHash +passwordResetExpires')
    || await M.Admin.findOne(criteria).select('+passwordResetTokenHash +passwordResetExpires');
  if (!account) return res.status(400).json({ message: 'This password reset link is invalid or expired.' });

  account.password = await bcrypt.hash(password, 12);
  account.passwordChangedAt = new Date();
  account.passwordResetTokenHash = undefined;
  account.passwordResetExpires = undefined;
  await account.save();
  res.json({ message: 'Password updated. You can now sign in.' });
});

// Content: anyone can read, only admin can change
function content(path, Model, fields, publicFilter = {}, searchFields = []) {
  const visible = (req) => visibleContentFilter(req, path, publicFilter);
  router.get(`/${path}`, optionalAuth, async (req, res) => {
    const filter = visible(req);
    if (!wantsPagination(req)) return res.json(await Model.find(filter).sort(newest));
    const options = parseListOptions(req.query);
    const query = trustedFilter(buildListFilter({ base: filter, fields: searchFields, kind: path.slice(0, -1) }, options));
    const [items, total] = await Promise.all([
      Model.find(query).sort(newest).skip(options.skip).limit(options.limit),
      Model.countDocuments(query),
    ]);
    res.json({ items, total, page: options.page, limit: options.limit, pages: Math.ceil(total / options.limit) });
  });
  router.get(`/${path}/:id`, optionalAuth, async (req, res) => found(res, await Model.findOne(trustedFilter({ ...visible(req), _id: req.params.id }))));
  router.post(`/${path}`, admin, async (req, res) => res.status(201).json(await Model.create(pick(req.body, fields))));
  router.put(`/${path}/:id`, admin, async (req, res) => found(res, await Model.findByIdAndUpdate(req.params.id, pick(req.body, fields), { new: true, runValidators: true })));
  router.delete(`/${path}/:id`, admin, async (req, res) => found(res, await Model.findByIdAndDelete(req.params.id)));
}
content('blogs', M.Blog, ['title', 'category', 'excerpt', 'content', 'image', 'author', 'published', 'isDemo'], { published: true }, ['title', 'category', 'excerpt', 'author']);
content('projects', M.Project, ['title', 'category', 'description', 'challenge', 'role', 'approach', 'outcome', 'technologies', 'image', 'link', 'featured', 'published', 'isDemo'], { $or: [{ published: true }, { published: { $exists: false } }] }, ['title', 'category', 'description', 'challenge', 'role', 'approach', 'outcome', 'technologies']);
content('testimonials', M.Testimonial, ['name', 'company', 'message', 'rating', 'published', 'isDemo'], { $or: [{ published: true }, { published: { $exists: false } }] }, ['name', 'company', 'message']);
content('careers', M.Career, ['title', 'location', 'type', 'description', 'open', 'isDemo'], { open: true }, ['title']);

router.get('/search', async (req, res) => {
  const options = parseListOptions(req.query);
  if (options.search.length < 2) return res.status(400).json({ message: 'Search query must contain at least two characters' });

  const limit = Math.min(options.limit, 12);
  const articleFilter = trustedFilter(buildGlobalSearchFilter(
    { published: true },
    ['title', 'category', 'excerpt', 'author'],
    options.search,
  ));
  const projectFilter = trustedFilter(buildGlobalSearchFilter(
    { $or: [{ published: true }, { published: { $exists: false } }] },
    ['title', 'category', 'description', 'challenge', 'role', 'approach', 'outcome', 'technologies'],
    options.search,
  ));
  const [articles, projects] = await Promise.all([
    M.Blog.find(articleFilter).select('title category excerpt author image isDemo createdAt').sort(newest).limit(limit).lean(),
    M.Project.find(projectFilter).select('title category description technologies image link featured isDemo').sort(newest).limit(limit).lean(),
  ]);
  res.json({
    articles,
    projects: projects.map((project) => ({ ...project, description: project.description?.slice(0, 320) || '' })),
  });
});

// Forms: visitors submit, admin manages
function forms(path, Model, fields) {
  router.post(`/${path}`, formLimit, path === 'applications' ? user : optionalAuth, async (req, res) => {
    const data = pick(req.body, fields);
    if (req.account?.role === 'user') data.user = req.account.id;
    if (Model === M.Application && !(await M.Career.exists(trustedFilter({ _id: data.career, open: true, isDemo: { $ne: true }, title: { $not: /^\[sample\]/i } })))) return res.status(400).json({ message: 'Job is not open' });
    if (Model === M.Inquiry) data.statusHistory = [{ status: 'new', note: 'Request received' }];
    const doc = await Model.create(data);
    const [notifications] = await Promise.all([sendFormEmails(path, doc)]);
    const result = { message: 'Submitted successfully', id: doc.id, notifications };
    if (Model === M.Application) result.tracked = Boolean(doc.user);
    res.status(201).json(result);
  });
  router.get(`/${path}`, admin, async (req, res) => {
    const statuses = Model.schema.path('status')?.enumValues || [];
    const filter = wantsPagination(req) ? trustedFilter(buildListFilter({
      fields: ['name', 'email', 'phone', 'service', 'company', 'subject', 'details', 'message', 'coverLetter', 'preferredDate', 'preferredTime', 'timezone', 'topics'],
      statuses,
    }, parseListOptions(req.query))) : {};
    let query = Model.find(filter).sort(newest);
    if (Model === M.Application) query.populate('career', 'title location type');
    if (!wantsPagination(req)) return res.json(await query);
    const options = parseListOptions(req.query);
    const [items, total] = await Promise.all([
      query.skip(options.skip).limit(options.limit),
      Model.countDocuments(filter),
    ]);
    res.json({ items, total, page: options.page, limit: options.limit, pages: Math.ceil(total / options.limit) });
  });
  if (Model === M.Inquiry) router.get('/inquiries/mine', user, async (req, res) => res.json(await Model.find({ user: req.account.id }).sort(newest)));
  if (Model === M.Application) router.get('/applications/mine', user, async (req, res) => res.json(await Model.find({ user: req.account.id }).select('career status createdAt updatedAt').populate('career', 'title location type').sort(newest)));
  if (Model === M.MeetingRequest) router.get('/meeting-requests/mine', user, async (req, res) => res.json(await Model.find({ user: req.account.id }).sort(newest)));
  router.get(`/${path}/:id`, admin, async (req, res) => found(res, await Model.findById(req.params.id)));
  router.patch(`/${path}/:id`, admin, async (req, res) => {
    const current = await Model.findById(req.params.id);
    if (!current) return res.status(404).json({ message: 'Not found' });
    const { status, assignedTo, nextStep, milestones, sharedFiles } = pick(req.body, ['status', 'assignedTo', 'nextStep', 'milestones', 'sharedFiles']);
    const hasPlanUpdate = assignedTo !== undefined || nextStep !== undefined || milestones !== undefined || sharedFiles !== undefined;
    if (status === undefined && !(Model === M.Inquiry && hasPlanUpdate)) return res.status(400).json({ message: 'Status or a project workspace update is required' });
    if (Model === M.Inquiry) {
      if (assignedTo !== undefined && typeof assignedTo !== 'string') return res.status(400).json({ message: 'Assignee must be text' });
      if (nextStep !== undefined && typeof nextStep !== 'string') return res.status(400).json({ message: 'Next step must be text' });
      if (milestones !== undefined && (!Array.isArray(milestones) || milestones.length > 20)) return res.status(400).json({ message: 'Milestones must be a list of up to 20 items' });
      if (sharedFiles !== undefined && (!Array.isArray(sharedFiles) || sharedFiles.length > 20)) return res.status(400).json({ message: 'Shared resources must be a list of up to 20 items' });
    }
    const statusChanged = status !== undefined && current.status !== status;
    if (status !== undefined) current.status = status;
    if (Model === M.Inquiry) {
      if (assignedTo !== undefined) current.assignedTo = assignedTo;
      if (nextStep !== undefined) current.nextStep = nextStep;
      if (milestones !== undefined) current.milestones = milestones;
      if (sharedFiles !== undefined) current.sharedFiles = sharedFiles;
      const updateNote = req.body?.updateNote;
      if (updateNote !== undefined && (typeof updateNote !== 'string' || updateNote.length > 500)) return res.status(400).json({ message: 'Update note must be 500 characters or fewer' });
      if (statusChanged || hasPlanUpdate || updateNote?.trim()) {
        current.statusHistory.push({
          status: current.status,
          note: updateNote?.trim() || (statusChanged ? `Status updated to ${current.status}` : 'Project workspace updated'),
        });
      }
    }
    if (!statusChanged && !hasPlanUpdate) return res.json(current);
    await current.save();
    const career = Model === M.Application ? await M.Career.findById(current.career).select('title') : null;
    const emailStatus = await sendStatusEmail({ kind: path, record: current, career, status: current.status, clientUrl: clientUrl() });
    res.json({ ...current.toObject(), notifications: { submitter: emailStatus } });
  });
  router.delete(`/${path}/:id`, admin, async (req, res) => found(res, await Model.findByIdAndDelete(req.params.id)));
}
forms('contacts', M.Contact, ['name', 'email', 'phone', 'subject', 'message']);
forms('inquiries', M.Inquiry, ['name', 'email', 'phone', 'company', 'service', 'budget', 'timeline', 'details']);
forms('applications', M.Application, ['career', 'name', 'email', 'phone', 'resumeUrl', 'coverLetter']);
forms('meeting-requests', M.MeetingRequest, ['name', 'email', 'phone', 'preferredDate', 'preferredTime', 'timezone', 'topics']);

router.get('/admin/stats', admin, async (req, res) => {
  const [users, contacts, inquiries, blogs, projects, testimonials, applications, meetingRequests, contactStages, inquiryStages] = await Promise.all([
    M.User.countDocuments(),
    M.Contact.countDocuments(),
    M.Inquiry.countDocuments(trustedFilter({ isDemo: { $ne: true } })),
    M.Blog.countDocuments({ published: true }),
    M.Project.countDocuments(trustedFilter({ $or: [{ published: true }, { published: { $exists: false } }] })),
    M.Testimonial.countDocuments(trustedFilter({ $or: [{ published: true }, { published: { $exists: false } }] })),
    M.Application.countDocuments(),
    M.MeetingRequest.countDocuments(),
    M.Contact.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    M.Inquiry.aggregate([{ $match: { isDemo: { $ne: true } } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);
  const stageCounts = (Model, counts) => Object.fromEntries(Model.schema.path('status').enumValues.map((value) => [value, counts.find((item) => item._id === value)?.count || 0]));
  res.json({
    User: users,
    Contact: contacts,
    Inquiry: inquiries,
    Blog: blogs,
    Project: projects,
    Testimonial: testimonials,
    Application: applications,
    MeetingRequest: meetingRequests,
    Inbox: { contacts: stageCounts(M.Contact, contactStages), inquiries: stageCounts(M.Inquiry, inquiryStages) },
  });
});

export default router;
