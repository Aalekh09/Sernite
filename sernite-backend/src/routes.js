import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { rateLimit } from 'express-rate-limit';
import * as M from './models.js';
import { sign, requireRole, optionalAuth } from './auth.js';

const router = Router();
const admin = requireRole('admin');
const user = requireRole('user');
const limit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20 });
const pick = (body = {}, keys) => Object.fromEntries(keys.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));
const found = (res, doc) => (doc ? res.json(doc) : res.status(404).json({ message: 'Not found' }));
const newest = { createdAt: -1 };

router.get('/health', (req, res) => res.json({ status: 'ok', database: 'connected' }));

router.post('/auth/register', limit, async (req, res) => {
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
router.post('/auth/login', limit, login(M.User, 'user'));
router.post('/auth/admin/login', limit, login(M.Admin, 'admin'));
router.get('/auth/me', optionalAuth, (req, res) => (req.account ? res.json(req.account) : res.status(401).json({ message: 'Please log in' })));

// Content: anyone can read, only admin can change
function content(path, Model, fields, publicFilter = {}) {
  const visible = (req) => (req.account?.role === 'admin' ? {} : publicFilter);
  router.get(`/${path}`, optionalAuth, async (req, res) => res.json(await Model.find(visible(req)).sort(newest)));
  router.get(`/${path}/:id`, optionalAuth, async (req, res) => found(res, await Model.findOne({ ...visible(req), _id: req.params.id })));
  router.post(`/${path}`, admin, async (req, res) => res.status(201).json(await Model.create(pick(req.body, fields))));
  router.put(`/${path}/:id`, admin, async (req, res) => found(res, await Model.findByIdAndUpdate(req.params.id, pick(req.body, fields), { new: true, runValidators: true })));
  router.delete(`/${path}/:id`, admin, async (req, res) => found(res, await Model.findByIdAndDelete(req.params.id)));
}
content('blogs', M.Blog, ['title', 'category', 'excerpt', 'content', 'image', 'author', 'published'], { published: true });
content('projects', M.Project, ['title', 'category', 'description', 'technologies', 'image', 'link', 'featured']);
content('testimonials', M.Testimonial, ['name', 'company', 'message', 'rating']);
content('careers', M.Career, ['title', 'location', 'type', 'description', 'open'], { open: true });

// Forms: visitors submit, admin manages
function forms(path, Model, fields) {
  router.post(`/${path}`, limit, optionalAuth, async (req, res) => {
    const data = pick(req.body, fields);
    if (req.account?.role === 'user') data.user = req.account.id;
    if (Model === M.Application && !(await M.Career.exists({ _id: data.career, open: true }))) return res.status(400).json({ message: 'Job is not open' });
    const doc = await Model.create(data);
    const result = { message: 'Submitted successfully', id: doc.id };
    if (Model === M.Application) result.tracked = Boolean(doc.user);
    res.status(201).json(result);
  });
  router.get(`/${path}`, admin, async (req, res) => {
    const query = Model.find().sort(newest);
    if (Model === M.Application) query.populate('career', 'title location type');
    res.json(await query);
  });
  if (Model === M.Inquiry) router.get('/inquiries/mine', user, async (req, res) => res.json(await Model.find({ user: req.account.id }).sort(newest)));
  if (Model === M.Application) router.get('/applications/mine', user, async (req, res) => res.json(await Model.find({ user: req.account.id }).select('career status createdAt').populate('career', 'title location type').sort(newest)));
  router.get(`/${path}/:id`, admin, async (req, res) => found(res, await Model.findById(req.params.id)));
  router.patch(`/${path}/:id`, admin, async (req, res) => found(res, await Model.findByIdAndUpdate(req.params.id, pick(req.body, ['status']), { new: true, runValidators: true })));
  router.delete(`/${path}/:id`, admin, async (req, res) => found(res, await Model.findByIdAndDelete(req.params.id)));
}
forms('contacts', M.Contact, ['name', 'email', 'phone', 'subject', 'message']);
forms('inquiries', M.Inquiry, ['name', 'email', 'phone', 'company', 'service', 'budget', 'details']);
forms('applications', M.Application, ['career', 'name', 'email', 'phone', 'resumeUrl', 'coverLetter']);

router.get('/admin/stats', admin, async (req, res) => {
  const names = ['User', 'Contact', 'Inquiry', 'Blog', 'Project', 'Testimonial', 'Application'];
  const counts = await Promise.all(names.map((n) => M[n].countDocuments()));
  res.json(Object.fromEntries(names.map((n, i) => [n, counts[i]])));
});

export default router;
