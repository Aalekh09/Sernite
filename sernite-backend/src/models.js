import mongoose from 'mongoose';
const { Schema, model } = mongoose;

const str = { type: String, trim: true, maxlength: 200 };
const req = { ...str, required: true };
const long = { type: String, required: true, maxlength: 20000 };
const email = { ...req, lowercase: true, match: [/^\S+@\S+\.\S+$/, 'Invalid email'] };
const make = (name, fields) => model(name, new Schema(fields, { timestamps: true }));
const status = (values) => ({ type: String, enum: values, default: values[0] });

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
export const Inquiry = make('Inquiry', { user: { type: Schema.Types.ObjectId, ref: 'User' }, name: req, email, phone: str, company: str, service: req, budget: str, details: long, status: status(['new', 'in-progress', 'quoted', 'closed']), isDemo: { type: Boolean, default: false } });
export const Blog = make('Blog', { title: req, category: req, excerpt: str, content: long, image: str, author: str, published: { type: Boolean, default: false }, isDemo: { type: Boolean, default: false } });
export const Project = make('Project', { title: req, category: req, description: long, technologies: [str], image: str, link: str, featured: Boolean, published: { type: Boolean, default: true }, isDemo: { type: Boolean, default: false } });
export const Testimonial = make('Testimonial', { name: req, company: str, message: long, rating: { type: Number, min: 1, max: 5 }, isDemo: { type: Boolean, default: false } });
export const Career = make('Career', { title: req, location: req, type: str, description: long, open: { type: Boolean, default: true }, isDemo: { type: Boolean, default: false } });
export const Application = make('Application', { user: { type: Schema.Types.ObjectId, ref: 'User' }, career: { type: Schema.Types.ObjectId, ref: 'Career', required: true }, name: req, email, phone: str, resumeUrl: req, coverLetter: { type: String, maxlength: 5000 }, status: status(['new', 'shortlisted', 'rejected']) });
