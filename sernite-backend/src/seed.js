import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { Admin, Blog, Career, Inquiry, Project, Testimonial } from './models.js';

const { MONGO_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!MONGO_URI) throw new Error('Set MONGO_URI to your MongoDB Atlas connection string');
if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) throw new Error('Set ADMIN_EMAIL and an ADMIN_PASSWORD with at least 12 characters');
await mongoose.connect(MONGO_URI);
await Admin.findOneAndUpdate(
  { email: ADMIN_EMAIL.toLowerCase() },
  { name: 'Admin', password: await bcrypt.hash(ADMIN_PASSWORD, 12), role: 'admin' },
  { upsert: true }
);

const image = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`;
const sampleContent = [
  {
    model: Career,
    key: 'title',
    entries: [
      { title: '[Sample] Product Designer', location: 'Remote (India)', type: 'Full-time', description: 'Demo listing for preview only; this is not a real job vacancy. Help shape accessible, user-focused digital products.', open: true },
      { title: '[Sample] Full Stack Engineer', location: 'Bengaluru / Remote', type: 'Full-time', description: 'Demo listing for preview only; this is not a real job vacancy. Build and maintain customer-facing applications and APIs.', open: true },
      { title: '[Sample] QA Engineer', location: 'Remote (India)', type: 'Contract', description: 'Demo listing for preview only; this is not a real job vacancy. Improve product quality through thoughtful test planning and automation.', open: true },
      { title: '[Sample] Cloud Engineer', location: 'Pune / Remote', type: 'Full-time', description: 'Demo listing for preview only; this is not a real job vacancy. Help teams deploy secure, observable cloud services.', open: true },
      { title: '[Sample] Project Coordinator', location: 'Mumbai / Remote', type: 'Part-time', description: 'Demo listing for preview only; this is not a real job vacancy. Support clear communication and predictable project delivery.', open: true },
    ],
  },
  {
    model: Blog,
    key: 'title',
    entries: [
      { title: '[Sample] Start with the problem, not the platform', category: 'Product strategy', excerpt: 'A short demo article about grounding technology choices in user and business needs.', content: 'This is illustrative sample content for the Sernite website preview, not published advice or a client case study. Begin by identifying the people affected, the work they need to do, and how success will be measured. Then compare technology options against those needs.', image: image('photo-1460925895917-afdab827c52f'), author: 'Sernite Editorial (demo)', published: true },
      { title: '[Sample] Small releases make better feedback loops', category: 'Engineering', excerpt: 'A demo note on learning from smaller, reviewable increments.', content: 'This is illustrative sample content for the Sernite website preview. Smaller releases can make review and feedback more focused. Agree on a useful outcome, ship a manageable increment, and use what you learn to inform the next step.', image: image('photo-1519389950473-47ba0277781c'), author: 'Sernite Editorial (demo)', published: true },
      { title: '[Sample] Design for the whole journey', category: 'Design', excerpt: 'A sample perspective on making each step in a digital service feel connected.', content: 'This is illustrative sample content for the Sernite website preview. A useful experience considers the full journey: how people discover a service, understand their options, complete a task, and get help when needed.', image: image('photo-1559028012-481c04fa702d'), author: 'Sernite Editorial (demo)', published: true },
      { title: '[Sample] A practical checklist for a cloud move', category: 'Cloud', excerpt: 'A demo checklist of questions to ask before moving an application.', content: 'This is illustrative sample content for the Sernite website preview. Before a cloud move, map dependencies, identify data and access requirements, choose a rollback approach, and test the deployment with representative workloads.', image: image('photo-1451187580459-43490279c0fa'), author: 'Sernite Editorial (demo)', published: true },
      { title: '[Sample] Keep the interface quick and clear', category: 'Web development', excerpt: 'A sample article about straightforward performance improvements.', content: 'This is illustrative sample content for the Sernite website preview. Measure performance on real devices, optimize large assets, avoid unnecessary work during initial page load, and retest after each significant change.', image: image('photo-1498050108023-c5249f4df085'), author: 'Sernite Editorial (demo)', published: true },
    ],
  },
  {
    model: Project,
    key: 'title',
    entries: [
      { title: '[Sample] Retail inventory dashboard', category: 'Retail', description: 'Illustrative demo project, not client work. A dashboard concept for comparing online and store stock.', technologies: ['React', 'Node.js', 'MongoDB'], image: image('photo-1556742049-0cfed4f6a45d'), featured: true },
      { title: '[Sample] Clinic appointment portal', category: 'Healthcare', description: 'Illustrative demo project, not client work. A booking concept with appointment reminders and a patient-friendly schedule.', technologies: ['React', 'Express', 'MongoDB'], image: image('photo-1576091160399-112ba8d25d1d'), featured: true },
      { title: '[Sample] Learning progress workspace', category: 'Education', description: 'Illustrative demo project, not client work. A sample view for course progress, assignments and learner support.', technologies: ['React', 'Node.js'], image: image('photo-1509062522246-3755977927d7'), featured: true },
      { title: '[Sample] Delivery tracking experience', category: 'Logistics', description: 'Illustrative demo project, not client work. A tracking page concept that gives customers clearer delivery updates.', technologies: ['React', 'Maps API'], image: image('photo-1521791136064-7986c2920216'), featured: false },
      { title: '[Sample] Finance operations workspace', category: 'Financial services', description: 'Illustrative demo project, not client work. A concept for organizing onboarding steps and operational reporting.', technologies: ['React', 'Node.js', 'MongoDB'], image: image('photo-1460925895917-afdab827c52f'), featured: false },
    ],
  },
  {
    model: Testimonial,
    key: 'name',
    entries: [
      { name: 'Sample reviewer — Alex Example', company: 'Demo data; not a client endorsement', message: 'Illustrative sample review for preview only — this is not a real customer statement. The team kept the project goals clear and the next steps easy to understand.', rating: 5 },
      { name: 'Sample reviewer — Jordan Sample', company: 'Demo data; not a client endorsement', message: 'Illustrative sample review for preview only — this is not a real customer statement. Regular check-ins helped us make decisions with confidence.', rating: 5 },
      { name: 'Sample reviewer — Taylor Demo', company: 'Demo data; not a client endorsement', message: 'Illustrative sample review for preview only — this is not a real customer statement. The proposed experience was thoughtful and easy to follow.', rating: 4 },
      { name: 'Sample reviewer — Casey Example', company: 'Demo data; not a client endorsement', message: 'Illustrative sample review for preview only — this is not a real customer statement. The team explained technical trade-offs in practical terms.', rating: 5 },
      { name: 'Sample reviewer — Morgan Sample', company: 'Demo data; not a client endorsement', message: 'Illustrative sample review for preview only — this is not a real customer statement. The handover made the next steps clear for our team.', rating: 5 },
    ],
  },
  {
    model: Inquiry,
    key: 'email',
    entries: [
      { name: 'Sample inquiry — Avery Example', email: 'avery@example.com', company: 'Demo organization 1', service: 'Web Development', budget: 'Sample only', details: 'Demo quote request for preview only. No response is expected; this is not a real lead.' },
      { name: 'Sample inquiry — Blair Sample', email: 'blair@example.com', company: 'Demo organization 2', service: 'Cloud & DevOps', budget: 'Sample only', details: 'Demo quote request for preview only. No response is expected; this is not a real lead.' },
      { name: 'Sample inquiry — Cameron Example', email: 'cameron@example.com', company: 'Demo organization 3', service: 'Mobile App Development', budget: 'Sample only', details: 'Demo quote request for preview only. No response is expected; this is not a real lead.' },
      { name: 'Sample inquiry — Drew Sample', email: 'drew@example.com', company: 'Demo organization 4', service: 'UI/UX Design', budget: 'Sample only', details: 'Demo quote request for preview only. No response is expected; this is not a real lead.' },
      { name: 'Sample inquiry — Ellis Example', email: 'ellis@example.com', company: 'Demo organization 5', service: 'Custom Software Development', budget: 'Sample only', details: 'Demo quote request for preview only. No response is expected; this is not a real lead.' },
    ],
  },
];

for (const { model, key, entries } of sampleContent) {
  for (const entry of entries) {
    await model.updateOne({ [key]: entry[key] }, { $setOnInsert: entry }, { upsert: true });
  }
}

console.log('Admin ready; sample careers, articles, projects/images, testimonials and quote requests are ready.');
await mongoose.disconnect();
