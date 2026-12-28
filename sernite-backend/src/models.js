import mongoose from 'mongoose';
const { Schema, model } = mongoose;

const str = { type: String, trim: true, maxlength: 200 };
const req = { ...str, required: true };
const long = { type: String, required: true, maxlength: 20000 };
const email = { ...req, lowercase: true, match: [/^\S+@\S+\.\S+$/, 'Invalid email'] };
const make = (name, fields) => model(name, new Schema(fields, { timestamps: true }));
const status = (values) => ({ type: String, enum: values, default: values[0] });
const milestone = new Schema({
  title: { ...req, maxlength: 160 },
  status: status(['upcoming', 'in-progress', 'complete']),
  dueDate: { type: String, trim: true, maxlength: 40 },
}, { _id: false });
const sharedFile = new Schema({
  label: { ...req, maxlength: 160 },
  url: { ...req, match: [/^https:\/\/\S+$/i, 'Shared resources must use HTTPS'] },
}, { _id: false });
const statusUpdate = new Schema({
  status: { type: String, trim: true, maxlength: 40 },
  note: { type: String, trim: true, maxlength: 500 },
  at: { type: Date, default: Date.now },
}, { _id: false });

const account = {
  name: req,
  email: { ...email, unique: true },
  password: { type: String, required: true, select: false },
  passwordChangedAt: Date,
  passwordResetTokenHash: { type: String, select: false },
  passwordResetExpires: { type: Date, select: false },
};

export const User = make('User', account);
export const Admin = make('Admin', { ...account, role: { type: String, enum: ['admin'], default: 'admin' } });
export const Contact = make('Contact', { name: req, email, phone: str, subject: req, message: long, status: status(['new', 'in-progress', 'closed']) });
export const Inquiry = make('Inquiry', {
  user: { type: Schema.Types.ObjectId, ref: 'User' },
  name: req,
  email,
  phone: str,
  company: str,
  service: req,
  budget: str,
  timeline: str,
  details: long,
  status: status(['new', 'in-progress', 'quoted', 'closed']),
  statusHistory: { type: [statusUpdate], default: [] },
  assignedTo: { type: String, trim: true, maxlength: 160 },
  nextStep: { type: String, trim: true, maxlength: 500 },
  milestones: { type: [milestone], default: [] },
  sharedFiles: { type: [sharedFile], default: [] },
  isDemo: { type: Boolean, default: false },
});
export const Blog = make('Blog', { title: req, category: req, excerpt: str, content: long, image: str, author: str, published: { type: Boolean, default: false }, isDemo: { type: Boolean, default: false } });
export const Project = make('Project', {
  title: req,
  category: req,
  description: long,
  challenge: { type: String, trim: true, maxlength: 10000 },
  role: { type: String, trim: true, maxlength: 4000 },
  approach: { type: String, trim: true, maxlength: 10000 },
  outcome: { type: String, trim: true, maxlength: 5000 },
  technologies: [str],
  image: str,
  link: str,
  featured: Boolean,
  published: { type: Boolean, default: true },
  isDemo: { type: Boolean, default: false },
});
export const Testimonial = make('Testimonial', { name: req, company: str, message: long, rating: { type: Number, min: 1, max: 5 }, published: { type: Boolean, default: true }, isDemo: { type: Boolean, default: false } });
export const Career = make('Career', { title: req, location: req, type: str, description: long, open: { type: Boolean, default: true }, isDemo: { type: Boolean, default: false } });
export const Application = make('Application', { user: { type: Schema.Types.ObjectId, ref: 'User' }, career: { type: Schema.Types.ObjectId, ref: 'Career', required: true }, name: req, email, phone: str, resumeUrl: req, coverLetter: { type: String, maxlength: 5000 }, status: status(['new', 'shortlisted', 'rejected']) });
export const MeetingRequest = make('MeetingRequest', {
  user: { type: Schema.Types.ObjectId, ref: 'User' },
  name: req,
  email,
  phone: str,
  preferredDate: {
    ...req,
    validate: {
      validator: (value) => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
        const date = new Date(`${value}T00:00:00.000Z`);
        return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
      },
      message: 'Use a valid calendar date',
    },
  },
  preferredTime: { ...req, match: [/^(?:[01]\d|2[0-3]):[0-5]\d$/, 'Use a valid time'] },
  timezone: { ...req, maxlength: 100 },
  topics: { type: String, trim: true, maxlength: 2000 },
  status: status(['requested', 'confirmed', 'reschedule', 'cancelled']),
});
