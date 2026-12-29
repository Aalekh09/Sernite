import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { Admin, Blog, Career, Inquiry, Project, Testimonial } from './models.js';

const { MONGO_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!MONGO_URI) throw new Error('Set MONGO_URI to your MongoDB Atlas connection string');
if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8) throw new Error('Set ADMIN_EMAIL and an 8+ character ADMIN_PASSWORD');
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
      { title: '[Sample] Product Designer', location: 'Remote (India)', type: 'Full-time', description: 'Demo listing for preview only; this is not a real job vacancy. Help shape accessible, user-focused digital products.', open: true, isDemo: true },
      { title: '[Sample] Full Stack Engineer', location: 'Bengaluru / Remote', type: 'Full-time', description: 'Demo listing for preview only; this is not a real job vacancy. Build and maintain customer-facing applications and APIs.', open: true, isDemo: true },
      { title: '[Sample] QA Engineer', location: 'Remote (India)', type: 'Contract', description: 'Demo listing for preview only; this is not a real job vacancy. Improve product quality through thoughtful test planning and automation.', open: true, isDemo: true },
      { title: '[Sample] Cloud Engineer', location: 'Pune / Remote', type: 'Full-time', description: 'Demo listing for preview only; this is not a real job vacancy. Help teams deploy secure, observable cloud services.', open: true, isDemo: true },
      { title: '[Sample] Project Coordinator', location: 'Mumbai / Remote', type: 'Part-time', description: 'Demo listing for preview only; this is not a real job vacancy. Support clear communication and predictable project delivery.', open: true, isDemo: true },
    ],
  },
  {
    model: Blog,
    key: 'title',
    entries: [
      { title: '[Sample] Start with the problem, not the platform', category: 'Product strategy', excerpt: 'A practical discovery approach for turning an operational problem into a technology brief—with users, constraints, and measurable outcomes in view.', content: `This article is illustrative sample content for the Sernite website preview, not published advice or a client case study. It shows the depth and structure a finished journal article can have.\n\n## Start with the work people need to do\nA request to “build an app” or “add AI” describes a possible solution, not the problem. Begin with the people affected and the work they are trying to complete. Ask where the process slows down, what information is missing, and what people do when the happy path fails.\n\nTalk with the people who perform the work as well as the people who receive its outcome. Their views often reveal hand-offs, exceptions, and informal workarounds that a high-level requirements document misses.\n\n## Make the outcome observable\nChoose a small number of indicators that describe the desired change. A useful measure might be time to complete a task, the number of manual corrections, or the percentage of requests that need follow-up. Record a baseline before changing the workflow.\n\n### Write a testable problem statement\n- Who is experiencing the problem?\n- What task or outcome is being affected?\n- What evidence shows that the problem matters?\n- What should measurably improve?\n\nKeep the statement focused enough that a team can tell whether a proposed feature helps.\n\n## Map constraints before selecting tools\nExisting systems, data quality, privacy obligations, accessibility, team skills, and operating costs all affect a solution. Capture these constraints early. They help distinguish a useful proof of concept from a system that can be responsibly operated.\n\nOnly then compare implementation options. A platform should fit the requirements and the people who will support it—not become the reason for the project.\n\n## Choose a small first release\nA first release should test the riskiest assumption and deliver a complete, useful slice of the workflow. Review it with users, measure the result, and decide what to improve next. This creates a feedback loop without committing the business to a large untested build.\n\n## Takeaway\nGood technology work starts with a clear problem, a shared measure of success, and a realistic view of constraints. Those foundations make later design and engineering decisions easier to explain and evaluate.`, image: image('photo-1460925895917-afdab827c52f'), author: 'Sernite Editorial (demo)', published: true, isDemo: true },
      { title: '[Sample] Small releases make better feedback loops', category: 'Engineering', excerpt: 'How to make incremental delivery useful: define a reviewable outcome, keep changes coherent, and turn feedback into the next decision.', content: `This is illustrative sample content for the Sernite website preview. It demonstrates an expanded engineering article, not a claim about a specific client engagement.\n\n## A release should answer a question\nSmaller releases help when each one gives the team useful evidence. Before building, state what the increment should make possible and what you want to learn. “Ship the settings screen” is a task; “let a user update their contact preference and confirm it persists” is a reviewable outcome.\n\n## Keep each increment coherent\nA thin vertical slice crosses the interface, API, and data needed for one complete task. It is easier to demonstrate and test than a collection of unfinished layers. Keep the scope small enough that the team can understand the change, but complete enough that feedback reflects realistic use.\n\n### A lightweight review checklist\n- Show the user journey from start to finish.\n- Include loading, empty, success, and error states.\n- Verify permissions and data handling.\n- Record open questions and decisions.\n- Agree on what evidence is needed before release.\n\n## Make feedback actionable\nAsk reviewers to perform a task rather than react only to a screenshot. Note what they expected, where they hesitated, and whether the outcome matched the requirement. Separate defects from new ideas so neither gets lost.\n\nWhen feedback conflicts, return to the intended outcome and supporting evidence. A review is not a vote on preferences; it is a chance to improve the solution while the change is still easy to adjust.\n\n## Protect quality as pace increases\nFrequent delivery does not mean skipping checks. Automated tests should protect stable behavior, while exploratory review checks the experience around it. Observe logs and errors after release, and keep a rollback path for changes that affect critical workflows.\n\n## Takeaway\nA good delivery rhythm connects a clear outcome to a small implementation, a focused review, and a deliberate next step. The result is a feedback loop that helps teams learn without trading away reliability.`, image: image('photo-1519389950473-47ba0277781c'), author: 'Sernite Editorial (demo)', published: true, isDemo: true },
      { title: '[Sample] Design for the whole journey', category: 'Design', excerpt: 'A service experience is more than a screen: connect discovery, decision-making, task completion, and support into one understandable journey.', content: `This is illustrative sample content for the Sernite website preview. It is a design example, not a real customer story.\n\n## Look beyond the interface\nPeople experience a service across many moments: finding it, deciding whether to trust it, preparing information, completing a task, and getting help afterward. A polished screen cannot compensate for a confusing hand-off or an unclear next step.\n\nMap the journey from the person’s perspective. Include the channels and teams involved, the information passed between them, and the points where someone may have to wait or repeat themselves.\n\n## Design for decisions and recovery\nAt each step, make the available choices and their consequences clear. Tell people what information is needed and why. When a service cannot continue, explain what happened and how to recover rather than presenting a vague error.\n\n### Useful questions for a journey review\n- What is the person trying to accomplish at this step?\n- What do they need to know before deciding?\n- What confirmation tells them the action succeeded?\n- How can they correct a mistake or ask for help?\n\n## Include the operational side\nA digital journey depends on the work behind it. Identify who reviews submissions, how exceptions are handled, and what information staff need to respond consistently. A design that ignores operations can make the front-end look simple while creating hidden manual work.\n\n## Test with realistic tasks\nUse a prototype or working slice to observe people completing representative tasks. Watch for uncertainty, repeated attempts, and mismatches between the interface and the service’s real rules. Fix the underlying cause instead of adding instructions to compensate for a confusing flow.\n\n## Takeaway\nA coherent service connects the user-facing interface with the decisions, hand-offs, and support that make the experience work. Design the full journey, then refine the details people encounter along the way.`, image: image('photo-1559028012-481c04fa702d'), author: 'Sernite Editorial (demo)', published: true, isDemo: true },
      { title: '[Sample] A practical checklist for a cloud move', category: 'Cloud', excerpt: 'A grounded cloud migration starts with dependency mapping, data and access decisions, recovery planning, and representative validation.', content: `This is illustrative sample content for the Sernite website preview. It is a general checklist, not a report of a completed migration.\n\n## Understand what the application depends on\nInventory the application, its runtime, data stores, scheduled work, integrations, identity needs, and operational owners. Map which dependencies are critical and how the system behaves when one is unavailable. Include configuration and secrets in the inventory without copying secret values into planning documents.\n\n## Decide how data and access will work\nClassify data by sensitivity and retention needs. Identify where it is stored, who can access it, and how it will be encrypted and backed up. Choose an identity approach that follows least privilege and can be reviewed after deployment.\n\n### Before moving a workload\n- Establish current reliability and performance baselines.\n- Identify external integrations and network requirements.\n- Select a data migration and verification strategy.\n- Define rollback triggers and decision owners.\n- Estimate ongoing cost, not only migration effort.\n\n## Migrate in controlled steps\nChoose a small workload or environment to validate the deployment path. Automate repeatable infrastructure and configuration where practical. Verify health, logs, access controls, backups, and representative user journeys before increasing traffic.\n\n## Plan for operating the new environment\nA migration is incomplete if nobody knows how to monitor or recover the system. Document alert ownership, backup restoration steps, deployment procedures, and cost review responsibilities. Test recovery rather than assuming that a successful backup is sufficient.\n\n## Takeaway\nA careful move is built from evidence: known dependencies, explicit data and access choices, tested recovery, and a validation plan. These decisions reduce surprises during cutover and after the system is live.`, image: image('photo-1451187580459-43490279c0fa'), author: 'Sernite Editorial (demo)', published: true, isDemo: true },
      { title: '[Sample] Keep the interface quick and clear', category: 'Web development', excerpt: 'A practical performance routine: measure real user journeys, prioritize the slowest meaningful work, and retest after each change.', content: `This is illustrative sample content for the Sernite website preview. It offers general web performance guidance, not measured results from a Sernite project.\n\n## Measure what people experience\nStart with a representative page and device, then observe the time until useful content appears and controls respond. Lab measurements help compare changes; real-user data shows how networks and devices affect the experience in practice.\n\nRecord a baseline and focus on the routes that matter most. A large number without context is difficult to prioritize. Connect performance observations to a task such as finding a service, reading an article, or submitting a request.\n\n## Find the work that delays the page\nLarge images, unnecessary JavaScript, render-blocking styles, and repeated network requests can all slow a page. Inspect the browser waterfall and bundle report before optimizing. Prefer changes that reduce work for the initial view without making later interactions confusing.\n\n### A focused review\n- Use appropriately sized, compressed images.\n- Load below-the-fold media lazily.\n- Remove unused code and avoid duplicate requests.\n- Keep layout dimensions stable while assets load.\n- Check keyboard interaction and reduced-motion behavior.\n\n## Keep the design clear while optimizing\nPerformance improvements should preserve readable text, visible focus, useful loading feedback, and accessible interactions. Avoid hiding content until an animation or script completes. Test the page with a slower connection and a smaller screen, not only a fast desktop browser.\n\n## Retest and keep watching\nAfter each change, compare the same journey and conditions. Check for regressions in functionality and visual quality. Once deployed, review performance trends and revisit large assets or new features that add work to the first render.\n\n## Takeaway\nFast interfaces come from measuring real journeys, addressing the biggest sources of delay, and validating that the experience remains clear and usable after each optimization.`, image: image('photo-1498050108023-c5249f4df085'), author: 'Sernite Editorial (demo)', published: true, isDemo: true },
    ],
  },
  {
    model: Project,
    key: 'title',
    entries: [
      { title: '[Sample] Retail inventory dashboard', category: 'Retail', description: 'Concept project, not client work. A retail operations dashboard bringing store and online stock into one reviewable view, with low-stock alerts and a clear way to investigate mismatches.', technologies: ['React', 'Node.js', 'MongoDB'], image: image('photo-1556742049-0cfed4f6a45d'), featured: true, published: true, isDemo: true },
      { title: '[Sample] Clinic appointment portal', category: 'Healthcare', description: 'Concept project, not client work. An appointment-booking experience with searchable availability, patient-friendly reminders, and staff tools for managing schedule changes.', technologies: ['React', 'Express', 'MongoDB'], image: image('photo-1576091160399-112ba8d25d1d'), featured: true, published: true, isDemo: true },
      { title: '[Sample] Learning progress workspace', category: 'Education', description: 'Concept project, not client work. A learning workspace bringing course progress, upcoming assignments, and support actions into one accessible dashboard.', technologies: ['React', 'Node.js'], image: image('photo-1509062522246-3755977927d7'), featured: true, published: true, isDemo: true },
      { title: '[Sample] Delivery tracking experience', category: 'Logistics', description: 'Concept project, not client work. A delivery-tracking experience with milestone updates, delivery windows, and clear exception handling for customers and support teams.', technologies: ['React', 'Maps API'], image: image('photo-1521791136064-7986c2920216'), featured: false, published: true, isDemo: true },
      { title: '[Sample] Finance operations workspace', category: 'Financial services', description: 'Concept project, not client work. A finance operations workspace for tracking onboarding steps, outstanding documents, and audit-ready status changes.', technologies: ['React', 'Node.js', 'MongoDB'], image: image('photo-1460925895917-afdab827c52f'), featured: false, published: true, isDemo: true },
    ],
  },
  {
    model: Testimonial,
    key: 'name',
    entries: [
      { name: 'Sample reviewer — Alex Example', company: 'Demo data; not a client endorsement', message: 'Illustrative sample review for preview only — this is not a real customer statement. The team kept the project goals clear and the next steps easy to understand.', rating: 5, isDemo: true },
      { name: 'Sample reviewer — Jordan Sample', company: 'Demo data; not a client endorsement', message: 'Illustrative sample review for preview only — this is not a real customer statement. Regular check-ins helped us make decisions with confidence.', rating: 5, isDemo: true },
      { name: 'Sample reviewer — Taylor Demo', company: 'Demo data; not a client endorsement', message: 'Illustrative sample review for preview only — this is not a real customer statement. The proposed experience was thoughtful and easy to follow.', rating: 4, isDemo: true },
      { name: 'Sample reviewer — Casey Example', company: 'Demo data; not a client endorsement', message: 'Illustrative sample review for preview only — this is not a real customer statement. The team explained technical trade-offs in practical terms.', rating: 5, isDemo: true },
      { name: 'Sample reviewer — Morgan Sample', company: 'Demo data; not a client endorsement', message: 'Illustrative sample review for preview only — this is not a real customer statement. The handover made the next steps clear for our team.', rating: 5, isDemo: true },
    ],
  },
  {
    model: Inquiry,
    key: 'email',
    entries: [
      { name: 'Sample inquiry — Avery Example', email: 'avery@example.com', company: 'Demo organization 1', service: 'Web Development', budget: 'Sample only', details: 'Demo quote request for preview only. No response is expected; this is not a real lead.', isDemo: true },
      { name: 'Sample inquiry — Blair Sample', email: 'blair@example.com', company: 'Demo organization 2', service: 'Cloud & DevOps', budget: 'Sample only', details: 'Demo quote request for preview only. No response is expected; this is not a real lead.', isDemo: true },
      { name: 'Sample inquiry — Cameron Example', email: 'cameron@example.com', company: 'Demo organization 3', service: 'Mobile App Development', budget: 'Sample only', details: 'Demo quote request for preview only. No response is expected; this is not a real lead.', isDemo: true },
      { name: 'Sample inquiry — Drew Sample', email: 'drew@example.com', company: 'Demo organization 4', service: 'UI/UX Design', budget: 'Sample only', details: 'Demo quote request for preview only. No response is expected; this is not a real lead.', isDemo: true },
      { name: 'Sample inquiry — Ellis Example', email: 'ellis@example.com', company: 'Demo organization 5', service: 'Custom Software Development', budget: 'Sample only', details: 'Demo quote request for preview only. No response is expected; this is not a real lead.', isDemo: true },
    ],
  },
];

const legacySampleBlogBodies = new Map([
  ['[Sample] Start with the problem, not the platform', 'This is illustrative sample content for the Sernite website preview, not published advice or a client case study. Begin by identifying the people affected, the work they need to do, and how success will be measured. Then compare technology options against those needs.'],
  ['[Sample] Small releases make better feedback loops', 'This is illustrative sample content for the Sernite website preview. Smaller releases can make review and feedback more focused. Agree on a useful outcome, ship a manageable increment, and use what you learn to inform the next step.'],
  ['[Sample] Design for the whole journey', 'This is illustrative sample content for the Sernite website preview. A useful experience considers the full journey: how people discover a service, understand their options, complete a task, and get help when needed.'],
  ['[Sample] A practical checklist for a cloud move', 'This is illustrative sample content for the Sernite website preview. Before a cloud move, map dependencies, identify data and access requirements, choose a rollback approach, and test the deployment with representative workloads.'],
  ['[Sample] Keep the interface quick and clear', 'This is illustrative sample content for the Sernite website preview. Measure performance on real devices, optimize large assets, avoid unnecessary work during initial page load, and retest after each significant change.'],
]);

const legacySampleProjectDescriptions = new Map([
  ['[Sample] Retail inventory dashboard', 'Illustrative demo project, not client work. A dashboard concept for comparing online and store stock.'],
  ['[Sample] Clinic appointment portal', 'Illustrative demo project, not client work. A booking concept with appointment reminders and a patient-friendly schedule.'],
  ['[Sample] Learning progress workspace', 'Illustrative demo project, not client work. A sample view for course progress, assignments and learner support.'],
  ['[Sample] Delivery tracking experience', 'Illustrative demo project, not client work. A tracking page concept that gives customers clearer delivery updates.'],
  ['[Sample] Finance operations workspace', 'Illustrative demo project, not client work. A concept for organizing onboarding steps and operational reporting.'],
]);

const seededSampleProjectDescriptions = new Map([
  ['[Sample] Retail inventory dashboard', 'Concept project, not client work. A retail operations dashboard bringing store and online stock into one reviewable view, with low-stock alerts and a clear way to investigate mismatches.'],
  ['[Sample] Clinic appointment portal', 'Concept project, not client work. An appointment-booking experience with searchable availability, patient-friendly reminders, and staff tools for managing schedule changes.'],
  ['[Sample] Learning progress workspace', 'Concept project, not client work. A learning workspace bringing course progress, upcoming assignments, and support actions into one accessible dashboard.'],
  ['[Sample] Delivery tracking experience', 'Concept project, not client work. A delivery-tracking experience with milestone updates, delivery windows, and clear exception handling for customers and support teams.'],
  ['[Sample] Finance operations workspace', 'Concept project, not client work. A finance operations workspace for tracking onboarding steps, outstanding documents, and audit-ready status changes.'],
]);

const professionalCopy = new Map([
  ['[Sample] Product Designer', {
    title: 'Product Designer',
    description: 'Illustrative role description for preview only; this is not an open vacancy. Shape accessible product experiences through research, interaction design, prototyping, and close collaboration with engineering.',
  }],
  ['[Sample] Full Stack Engineer', {
    title: 'Full Stack Engineer',
    description: 'Illustrative role description for preview only; this is not an open vacancy. Build and maintain reliable web applications, APIs, and data workflows with a focus on quality, security, and clear documentation.',
  }],
  ['[Sample] QA Engineer', {
    title: 'Quality Assurance Engineer',
    description: 'Illustrative role description for preview only; this is not an open vacancy. Strengthen product quality through risk-based test planning, thoughtful exploratory testing, and maintainable automation.',
  }],
  ['[Sample] Cloud Engineer', {
    title: 'Cloud Engineer',
    description: 'Illustrative role description for preview only; this is not an open vacancy. Help design and operate secure, observable cloud environments with repeatable deployment and recovery practices.',
  }],
  ['[Sample] Project Coordinator', {
    title: 'Project Coordinator',
    description: 'Illustrative role description for preview only; this is not an open vacancy. Support predictable delivery through clear communication, organized decisions, and visible project actions.',
  }],
  ['[Sample] Retail inventory dashboard', {
    title: 'Retail Inventory Operations Dashboard',
    description: 'An illustrative retail operations concept that brings store and online stock into a single review workflow, with low-stock visibility and tools to investigate inventory discrepancies.',
    challenge: 'Retail teams need a dependable way to review inventory across store and online channels without relying on disconnected views.',
    role: 'Illustrative product and engineering team responsible for discovery, interface design, application development, and validation planning.',
    approach: 'Define a shared inventory view, make low-stock items easy to prioritize, and provide context for investigating mismatches before teams take action.',
    outcome: 'Illustrative target: make stock status and follow-up actions easier to review. This concept has no real client engagement or measured results.',
  }],
  ['[Sample] Clinic appointment portal', {
    title: 'Patient Appointment Scheduling Portal',
    description: 'An illustrative scheduling concept for browsing appointment availability, managing booking changes, and providing clear reminders through a patient-friendly interface.',
    challenge: 'Patients and staff need a clear scheduling flow that accounts for availability, booking changes, and timely communication.',
    role: 'Illustrative product and engineering team responsible for service-flow design, interface development, and usability validation planning.',
    approach: 'Present available times clearly, explain each booking step, and give staff a straightforward way to manage schedule changes.',
    outcome: 'Illustrative target: make appointment selection and schedule updates easier to understand. This concept has no real client engagement or measured results.',
  }],
  ['[Sample] Learning progress workspace', {
    title: 'Learner Progress Workspace',
    description: 'An illustrative learning workspace that brings course progress, upcoming assignments, and support actions together in an accessible dashboard.',
    challenge: 'Learners need to understand what they have completed, what is coming next, and where to find support.',
    role: 'Illustrative product and engineering team responsible for information architecture, interface design, and implementation planning.',
    approach: 'Organize learning tasks around clear next steps, show progress in context, and make support resources easy to locate.',
    outcome: 'Illustrative target: help learners identify their next task and available support. This concept has no real client engagement or measured results.',
  }],
  ['[Sample] Delivery tracking experience', {
    title: 'Delivery Tracking Experience',
    description: 'An illustrative tracking experience with milestone updates, delivery windows, and clear exception guidance for customers and support teams.',
    challenge: 'Customers need useful delivery updates and a clear next step when a shipment changes status or encounters an exception.',
    role: 'Illustrative product and engineering team responsible for journey design, tracking interface, and status communication planning.',
    approach: 'Make shipment milestones easy to scan, distinguish estimates from confirmed events, and explain how to get help when plans change.',
    outcome: 'Illustrative target: make delivery status and exception handling easier to follow. This concept has no real client engagement or measured results.',
  }],
  ['[Sample] Finance operations workspace', {
    title: 'Finance Operations Workspace',
    description: 'An illustrative operations concept for organizing onboarding steps, outstanding documents, and reviewable status changes.',
    challenge: 'Operations teams need a consistent view of onboarding progress, outstanding information, and the history of key decisions.',
    role: 'Illustrative product and engineering team responsible for workflow discovery, interface design, and application planning.',
    approach: 'Group work by status and owner, make outstanding requirements visible, and keep status changes understandable to reviewers.',
    outcome: 'Illustrative target: make onboarding progress and pending actions easier to review. This concept has no real client engagement or measured results.',
  }],
]);

for (const { model, key, entries } of sampleContent) {
  for (const entry of entries) {
    const seed = { ...entry, ...professionalCopy.get(entry.title) };
    if (model === Blog) {
      seed.title = entry.title.replace(/^\[Sample\]\s*/, '');
      seed.author = 'Sernite Editorial';
      seed.content = entry.content.replace(
        /^This (?:article is illustrative sample content for the Sernite website preview,[^\n]*|is illustrative sample content for the Sernite website preview[^\n]*)\n\n/,
        '',
      );
    }
    const insert = { ...seed };
    delete insert.isDemo;
    const set = {};
    if (entry.isDemo) set.isDemo = true;
    if (model === Career && entry.isDemo) {
      delete insert.open;
      set.open = false;
    }
    if (seed.title !== entry.title) {
      await model.updateOne(
        { [key]: entry[key], isDemo: true },
        { $set: { [key]: seed.title } },
      );
    }
    const update = { $setOnInsert: insert };
    if (Object.keys(set).length) update.$set = set;
    await model.updateOne(
      { [key]: seed[key] },
      update,
      { upsert: true },
    );
    if (model === Blog && legacySampleBlogBodies.has(entry.title)) {
      await model.updateOne(
        { title: seed.title, content: legacySampleBlogBodies.get(entry.title) },
        { $set: { content: seed.content, excerpt: seed.excerpt, author: seed.author, isDemo: true } },
      );
    }
    if (model === Project) {
      for (const description of [legacySampleProjectDescriptions.get(entry.title), seededSampleProjectDescriptions.get(entry.title)].filter(Boolean)) {
        await model.updateOne(
          { title: seed.title, description, isDemo: true },
          { $set: { description: seed.description, challenge: seed.challenge, role: seed.role, approach: seed.approach, outcome: seed.outcome } },
        );
      }
    }
    if (model === Blog) {
      const existing = await model.findOne({
        title: seed.title,
        isDemo: true,
        content: /^This (?:article is illustrative sample content for the Sernite website preview|is illustrative sample content for the Sernite website preview)/,
      }).select('content author');
      if (existing) {
        const content = existing.content.replace(
          /^This (?:article is illustrative sample content for the Sernite website preview,[^\n]*|is illustrative sample content for the Sernite website preview[^\n]*)\n\n/,
          '',
        );
        const set = { content };
        if (existing.author === 'Sernite Editorial (demo)') set.author = seed.author;
        await model.updateOne({ _id: existing._id }, { $set: set });
      }
    }
    if (model === Career) {
      await model.updateOne(
        { title: seed.title, isDemo: true, description: /^Demo listing for preview only;/ },
        { $set: { description: seed.description, open: false } },
      );
    }
  }
}

console.log('Admin ready; sample careers, articles, projects/images, testimonials and quote requests are ready.');
await mongoose.disconnect();
