import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { api, notificationMessage, session } from './auth.js';
import { isIllustrativeSample } from './contentLabels.js';
import { services } from './data.js';
import { industryProfiles } from './industryData.js';
import { editorialImages, industryImages, pageImages } from './visuals.js';

function useList(path) {
  const [state, setState] = useState({ loading: true, items: [] });
  useEffect(() => {
    let active = true;
    api(path).then((items) => { if (active) setState({ items }); })
      .catch(() => { if (active) setState({ items: [], error: true }); });
    return () => { active = false; };
  }, [path]);
  return state;
}
const CAREER_PAGE_SIZE = 5;

function useCareers(page, title) {
  const [state, setState] = useState({ loading: true, items: [], total: 0, pages: 0 });
  useEffect(() => {
    let active = true;
    const query = new URLSearchParams({ page: String(page), limit: String(CAREER_PAGE_SIZE) });
    if (title) query.set('q', title);
    api(`careers?${query}`)
      .then((data) => {
        if (active) setState({ ...data, loading: false });
      })
      .catch(() => {
        if (active) setState({ loading: false, items: [], total: 0, pages: 0, error: true });
      });
    return () => { active = false; };
  }, [page, title]);
  return state;
}

const Status = ({ state, empty }) => <p role="status">{state.loading ? 'Loading…' : state.error ? 'Couldn’t load. Please refresh.' : !state.items.length ? empty : ''}</p>;
const Cards = ({ items, className = 'info-grid', images = [] }) => <div className={className}>{items.map(([h, p], i) => <article key={h}>{images.length > 0 && <img src={images[i % images.length]} alt="" loading="lazy" />}<span>{String(i + 1).padStart(2, '0')}</span><h3>{h}</h3><p>{p}</p></article>)}</div>;
const Page = ({ title, intro, children, eyebrow = 'Sernite company', image }) => <><section className="inner-hero company-hero"><div className="company-hero-copy"><p className="eyebrow"><span />{eyebrow}</p><h1>{title}</h1><p>{intro}</p></div><div className="company-hero-visual"><img src={image || pageImages[title] || editorialImages[0]} alt="" fetchPriority="high" /><span>PEOPLE · PRODUCTS · PROGRESS</span></div></section><section className="content-section">{children}<div className="section-cta"><p>Have a project or partnership in mind?</p><Link className="button" to="/contact">Start a conversation <span>→</span></Link></div></section></>;

export const About = () => (
  <>
    <section className="about-hero">
      <div className="about-hero-inner">
        <div className="about-hero-copy">
          <p className="eyebrow"><span />About Sernite / Our point of view</p>
          <h1>Technology should move your business <em>forward.</em></h1>
          <p>We bring strategy, design and engineering together to turn complex challenges into useful, dependable digital products.</p>
          <div className="about-hero-actions"><Link className="button" to="/services">Explore our capabilities <span>→</span></Link><Link className="about-secondary-link" to="/contact">Meet your technology partner <span>↗</span></Link></div>
          <div className="about-capability-line"><span>STRATEGY</span><i /> <span>PRODUCT</span><i /> <span>ENGINEERING</span></div>
        </div>
        <div className="about-hero-visual">
          <img src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1200&q=85" alt="A team collaborating around a shared project" />
          <div className="about-visual-shade" />
          <div className="about-visual-note"><span className="about-note-mark" aria-hidden="true">S.</span><div><strong>Built around real needs.</strong><small>Thoughtful work, made to last.</small></div><i aria-hidden="true">↗</i></div>
        </div>
      </div>
      <div className="about-hero-footer"><span>Independent thinking. Practical technology.</span><span>SERNITE TECHNOLOGY SERVICES</span></div>
    </section>
    <section className="content-section about-story">
      <div className="about-story-visual"><img src={editorialImages[1]} alt="Colleagues sharing ideas during a project workshop" loading="lazy" /><span>CLARITY AT EVERY STEP</span></div>
      <div className="about-story-copy"><h2>A thoughtful partner for the work technology makes possible.</h2><p>Sernite is a technology services company helping startups, enterprises and growing businesses design and build modern digital solutions.</p><p>We start by understanding the problem, the people affected by it and the outcome the business needs. Then we bring the right mix of product thinking and engineering to make progress visible.</p><div className="about-story-links"><Link to="/case-studies">See how we approach challenges <span>→</span></Link><Link to="/team">Meet the roles behind the work <span>→</span></Link></div></div>
    </section>
    <section className="about-principles">
      <div className="about-principles-inner">
        <div className="about-principles-heading"><p className="section-kicker">What guides us</p><h2>Good work is built on good decisions.</h2><p>Our principles shape how we plan, collaborate and deliver—not just what we ship.</p></div>
        <div className="about-pillar-grid">
          {[
            ['01', 'Start with the business', 'We focus on the problem and the people using the solution before choosing the technology.'],
            ['02', 'Make progress visible', 'Short iterations, regular demos and clear communication keep decisions grounded.'],
            ['03', 'Build for the long term', 'Security, accessibility and maintainability are part of the work from the beginning.'],
          ].map(([number, title, text]) => <article className="about-pillar" key={number}><span>{number} / PRINCIPLE</span><h3>{title}</h3><p>{text}</p><i>↗</i></article>)}
        </div>
      </div>
    </section>
    <section className="content-section about-way">
      <div className="about-way-heading"><p className="section-kicker">How we work</p><h2>From first conversation to confident launch.</h2><p>One collaborative process, shaped around your goals and delivery needs.</p></div>
      <div className="about-way-grid">
        {[
          ['01', 'Listen & align', 'Clarify goals, users, constraints and the outcomes that matter.'],
          ['02', 'Design with intent', 'Shape the experience and architecture before committing to the build.'],
          ['03', 'Build in iterations', 'Deliver working increments, review together and adapt with evidence.'],
          ['04', 'Launch & improve', 'Test carefully, support release and make the next steps clear.'],
        ].map(([number, title, text]) => <article key={number}><span>{number}</span><h3>{title}</h3><p>{text}</p></article>)}
      </div>
    </section>
    <section className="about-cta"><div><p className="section-kicker light">A good place to start</p><h2>Tell us what you want to make possible.</h2><p>We’ll help turn the first conversation into a clear next step.</p></div><Link className="button button-light" to="/contact">Start a conversation <span>→</span></Link></section>
  </>
);

export const Industries = () => (
  <Page title="Industries we serve" intro="Each industry has its own workflows and risks. Here is where we can help.">
    <div className="industry-grid industry-directory">{industryProfiles.map((industry, index) => <Link className={`industry-card industry-card-${index + 1}`} to={`/industries/${industry.slug}`} key={industry.slug} aria-label={`Explore ${industry.title} capabilities`}><img src={industry.image} alt="" loading="lazy" /><span className="industry-shade" /><span className="industry-index">0{index + 1} / SECTOR</span><span className="industry-copy"><small>{industry.line}</small><strong>{industry.title}</strong></span><p className="industry-description">{industry.cardDescription}</p></Link>)}</div>
  </Page>
);

export function IndustryDetail() {
  const { slug } = useParams();
  const industry = industryProfiles.find((profile) => profile.slug === slug);
  if (!industry) return <Page title="Industry not found" intro="Explore our industry areas or browse the services we offer."><Link className="text-link" to="/industries">Back to industries <span>→</span></Link></Page>;

  const relatedServices = industry.services.map((serviceSlug) => services.find((service) => service.slug === serviceSlug)).filter(Boolean);
  const scenario = industry.scenarioSlug && caseStudyScenarios.find((item) => item.slug === industry.scenarioSlug);

  return <Page title={industry.title} intro={industry.intro} eyebrow={`Industry focus / ${industry.line}`} image={industry.image}>
    <div className="industry-detail-layout">
      <section className="industry-detail-section">
        <p className="section-kicker">Where teams often start</p>
        <h2>Workflows worth understanding.</h2>
        <div className="industry-focus-grid">{industry.focusAreas.map((area, index) => <article key={area}><span>0{index + 1} / FOCUS AREA</span><h3>{area}</h3></article>)}</div>
      </section>
      <section className="industry-detail-section">
        <p className="section-kicker">Plan with context</p>
        <h2>Questions to consider early.</h2>
        <ul className="industry-considerations">{industry.considerations.map((item) => <li key={item}>{item}</li>)}</ul>
      </section>
      <section className="industry-detail-section">
        <div className="records-heading"><div><p className="section-kicker">Relevant capabilities</p><h2>Services to explore.</h2></div><Link className="text-link" to="/services">All services <span>→</span></Link></div>
        <div className="industry-service-grid">{relatedServices.map((service) => <article className="industry-service-card" key={service.slug}><p className="article-meta">Sernite service</p><h3><Link to={`/services/${service.slug}`}>{service.name}</Link></h3><p>{service.problem}</p><Link className="text-link" to={`/quote?service=${encodeURIComponent(service.name)}`}>Discuss this capability <span>→</span></Link></article>)}</div>
      </section>
      {scenario && <section className="industry-scenario-card"><p className="sample-content-label">Illustrative scenario · not past client work</p><p className="section-kicker">{scenario.sector}</p><h2>{scenario.title}</h2><p>{scenario.challenge}</p><Link className="text-link" to={`/case-studies/${scenario.slug}`}>Explore the scenario <span>→</span></Link></section>}
    </div>
  </Page>;
}

export const caseStudyScenarios = [
  {
    slug: 'retail-stock-visibility',
    title: 'Retail stock visibility',
    sector: 'Commerce systems',
    image: industryImages[2].image,
    challenge: 'Store and online inventory can drift when sales channels rely on separate stock records. The scenario is to make availability clearer before an order is placed.',
    role: 'Potential Sernite contribution: workflow discovery, inventory integration design, implementation and release testing.',
    approach: ['Map inventory ownership and update timing across channels.', 'Define a shared stock service and rules for reservations and corrections.', 'Connect storefront and store workflows, then test edge cases such as returns and partial fulfillment.'],
    measures: ['Order cancellations caused by stock mismatch', 'Time to reconcile inventory differences', 'Accuracy of available-to-promise stock'],
  },
  {
    slug: 'clinic-appointment-access',
    title: 'Clinic appointment access',
    sector: 'Healthcare workflows',
    image: industryImages[0].image,
    challenge: 'When appointments are coordinated only by phone, patients and staff have limited visibility into available slots and changes.',
    role: 'Potential Sernite contribution: service design, booking-flow development, reminder integration and accessibility review.',
    approach: ['Document scheduling rules, user roles and privacy constraints.', 'Design a clear appointment flow with confirmation and change handling.', 'Integrate reminders and test common scheduling conflicts before release.'],
    measures: ['Time required to find and confirm a slot', 'Missed appointment rate', 'Staff effort spent on scheduling calls'],
  },
  {
    slug: 'delivery-status-visibility',
    title: 'Delivery status visibility',
    sector: 'Logistics operations',
    image: industryImages[4].image,
    challenge: 'Customers may need to contact support when delivery progress is unavailable or updates are delayed.',
    role: 'Potential Sernite contribution: operations mapping, tracking interface, event integration and operational handover.',
    approach: ['Identify reliable delivery events and the systems that produce them.', 'Define a customer-facing tracking view with clear, appropriately timed updates.', 'Test delayed, missing and out-of-order events alongside support workflows.'],
    measures: ['Delivery-status support contacts', 'Freshness and completeness of tracking events', 'Time to resolve delivery exceptions'],
  },
];

export function CaseStudies() {
  return <Page title="Case studies" intro="Illustrative scenarios showing how we might approach common technology challenges. These are not past client engagements, and the measures below are not reported results.">
    <div className="case-study-collection">{caseStudyScenarios.map((scenario, index) => <article className={`case-study-feature case-study-feature-${index + 1}`} key={scenario.slug}>
      <Link to={`/case-studies/${scenario.slug}`} className="case-study-feature-image" aria-label={`Read the ${scenario.title} illustrative scenario`}><img src={scenario.image} alt="" loading="lazy" /><span>ILLUSTRATIVE SCENARIO / 0{index + 1}</span></Link>
      <div className="case-study-feature-copy"><p className="section-kicker">{scenario.sector} · not client work</p><h2>{scenario.title}</h2><p>{scenario.challenge}</p><Link className="text-link" to={`/case-studies/${scenario.slug}`}>Explore the approach <span>→</span></Link></div>
    </article>)}</div>
  </Page>;
}

export function CaseStudyDetail() {
  const { slug } = useParams();
  const scenario = caseStudyScenarios.find((item) => item.slug === slug);
  if (!scenario) return <Page title="Scenario not found" intro="This illustrative scenario is not available."><Link className="text-link" to="/case-studies">Back to case studies <span>→</span></Link></Page>;
  return <Page title={scenario.title} intro={`${scenario.sector} / Illustrative scenario`}>
    <article className="case-study-detail">
      <p className="sample-content-label">Illustrative scenario · not past client work · no measured outcome is claimed</p>
      <div className="case-study-detail-lead"><div><p className="section-kicker">The challenge</p><h2>Start with the operational problem.</h2><p>{scenario.challenge}</p></div><div><p className="section-kicker">Potential role</p><p>{scenario.role}</p></div></div>
      <section><p className="section-kicker">A considered approach</p><div className="case-study-steps">{scenario.approach.map((step, index) => <article key={step}><span>0{index + 1}</span><p>{step}</p></article>)}</div></section>
      <section className="case-study-measures"><div><p className="section-kicker">What to measure</p><h2>Agree outcomes before delivery.</h2><p>These are candidate evaluation measures, not results from an engagement. A real project would define the baseline and targets with its stakeholders.</p></div><ul>{scenario.measures.map((measure) => <li key={measure}>{measure}</li>)}</ul></section>
      <Link className="button" to="/quote">Discuss a similar challenge <span>→</span></Link>
    </article>
  </Page>;
}

export function ProjectCaseStudy() {
  const { id } = useParams();
  const [state, setState] = useState({ loading: true });
  useEffect(() => {
    let active = true;
    api(`projects/${id}`).then((item) => { if (active) setState({ item }); })
      .catch((error) => { if (active) setState({ error: error.message }); });
    return () => { active = false; };
  }, [id]);
  const item = state.item;
  const complete = item && [item.challenge, item.role, item.approach, item.outcome].every((value) => value?.trim());
  if (state.loading) return <Page title="Case study" intro="Loading the published project story."><p role="status">Loading case study…</p></Page>;
  if (state.error || !complete) return <Page title="Case study unavailable" intro="This project does not have a complete, published case study."><Link className="text-link" to="/portfolio">Back to portfolio <span>→</span></Link></Page>;
  return <Page title={item.title} intro={`${item.category} / Project case study`}>
    <article className="case-study-detail">
      {isIllustrativeSample(item) && <p className="sample-content-label">Illustrative demo · not client work · outcomes are not measured results</p>}
      <div className="case-study-detail-lead"><div><p className="section-kicker">The challenge</p><h2>A business problem worth solving.</h2><p>{item.challenge}</p></div><div><p className="section-kicker">Sernite’s role</p><p>{item.role}</p></div></div>
      <section><p className="section-kicker">Approach</p><p className="case-study-project-copy">{item.approach}</p></section>
      <section className="case-study-measures"><div><p className="section-kicker">{isIllustrativeSample(item) ? 'Illustrative outcome target' : 'Verified outcome'}</p><h2>{isIllustrativeSample(item) ? 'A target to validate.' : 'What changed.'}</h2><p>{item.outcome}</p></div>{item.image && <img src={item.image} alt={item.title} loading="lazy" />}</section>
      <Link className="button" to="/quote">Discuss a similar challenge <span>→</span></Link>
    </article>
  </Page>;
}

export const Team = () => (
  <Page title="Our team" intro="A project at Sernite brings these roles together.">
    <Cards items={[['Project manager', 'Plans milestones and keeps you informed.'], ['UI/UX designer', 'Researches users and designs the screens.'], ['Full stack developers', 'Build the interface, APIs and database.'], ['QA engineer', 'Tests features before each release.'], ['Cloud engineer', 'Handles deployment, monitoring and backups.']]} />
  </Page>
);

function Gallery({ title, intro, onlyFeatured }) {
  const state = useList('projects');
  const [category, setCategory] = useState('All');
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(() => searchParams.get('q') || '');
  const items = state.items.filter((p) => !onlyFeatured || p.featured);
  const normalizedSearch = search.trim().toLowerCase();
  const shown = items.filter((project) => (
    (category === 'All' || project.category === category)
    && (!normalizedSearch || [project.title, project.description, project.category, ...(project.technologies || [])].some((value) => value?.toLowerCase().includes(normalizedSearch)))
  ));
  return (
    <Page title={title} intro={intro}>
      <Status state={state} empty="No projects published yet." />
      {items.length > 0 && <div className="resource-filters portfolio-filters">
        <label>Search projects<input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Title, capability, or technology" /></label>
        <label>Category<select value={category} onChange={(event) => setCategory(event.target.value)}>{['All', ...new Set(items.map((p) => p.category).filter(Boolean))].map((c) => <option key={c}>{c}</option>)}</select></label>
        <p role="status">{shown.length} of {items.length} projects</p>
      </div>}
      {!state.loading && !state.error && items.length > 0 && !shown.length && <p className="resource-empty" role="status">No projects match those filters. Try another search or category.</p>}
      <div className="project-grid">{shown.map((p, i) => (
        <article className="project-card" key={p._id}>
          <div className="project-visual"><img src={p.image || editorialImages[i % editorialImages.length]} alt={p.title} loading="lazy" /><span className="project-visual-index">{String(i + 1).padStart(2, '0')}</span><strong>{p.category || 'Digital product'}</strong></div>
          <div className="project-copy"><p>{p.category}</p>{isIllustrativeSample(p) && <span className="sample-content-label">Illustrative demo · not client work</span>}<h3>{p.title}</h3><p>{p.description}</p><small>{p.technologies?.join(' · ')}</small>{p.link && <a href={p.link} target="_blank" rel="noreferrer">View project ↗</a>}</div>
            {p.challenge && p.role && p.approach && p.outcome && <Link className="project-case-study-link" to={`/case-studies/project/${p._id}`}>Read case study <span>→</span></Link>}
        </article>
      ))}</div>
    </Page>
  );
}
export const Portfolio = () => <Gallery key="portfolio" title="Our portfolio" intro="Selected work we are proud to highlight." onlyFeatured />;
export const Projects = () => <Gallery key="projects" title="Our projects" intro="Browse all published projects by category." />;

export function Careers() {
  const [page, setPage] = useState(1);
  const [titleInput, setTitleInput] = useState('');
  const [titleSearch, setTitleSearch] = useState('');
  const state = useCareers(page, titleSearch);
  const [searchParams, setSearchParams] = useSearchParams();
  const [job, setJob] = useState(null);
  const [message, setMessage] = useState('');
  const [loginPromptFor, setLoginPromptFor] = useState(null);
  const [applicationIsTracked, setApplicationIsTracked] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const requestedId = searchParams.get('apply');
    if (!requestedId || session().role !== 'user' || job?._id === requestedId) return undefined;
    let active = true;
    api(`careers/${encodeURIComponent(requestedId)}`)
      .then((requestedJob) => {
        if (active && requestedJob.open !== false && !isIllustrativeSample(requestedJob)) setJob(requestedJob);
      })
      .catch(() => {
        if (active) setMessage('That role is no longer available. Please browse the current openings.');
      });
    return () => { active = false; };
  }, [job?._id, searchParams]);

  function startApplication(career) {
    if (session().role !== 'user') {
      setLoginPromptFor(career._id);
      return;
    }
    setLoginPromptFor(null);
    setJob(career);
    setMessage('');
    setApplicationIsTracked(false);
    setSearchParams({ apply: career._id });
  }

  async function apply(e) {
    e.preventDefault();
    const form = e.target;
    setBusy(true);
    setApplicationIsTracked(false);
    try {
      const body = { ...Object.fromEntries(new FormData(form)), career: job._id };
      const data = await api('applications', 'POST', body);
      form.reset();
      setApplicationIsTracked(Boolean(data.tracked));
      setMessage(`Application sent. Track its review status under My applications in your workspace.${notificationMessage(data.notifications)}`);
    } catch (err) {
      setMessage(`Application not sent: ${err.message}`);
    } finally {
      setBusy(false);
    }
  }
  const jobs = state.items.filter((career) => !isIllustrativeSample(career));
  function searchJobs(event) {
    event.preventDefault();
    setPage(1);
    setTitleSearch(titleInput.trim());
  }
  function clearSearch() {
    setTitleInput('');
    setTitleSearch('');
    setPage(1);
  }
  return (
    <Page title="Careers" intro="See open roles and apply online.">
      <form className="career-search" onSubmit={searchJobs}>
        <label htmlFor="career-title-search">Search open roles by title</label>
        <div className="career-search-controls">
          <input id="career-title-search" type="search" value={titleInput} onChange={(event) => setTitleInput(event.target.value)} placeholder="e.g. Product Designer" />
          <button className="button" type="submit">Search roles <span>→</span></button>
          {(titleInput || titleSearch) && <button className="career-search-clear" type="button" onClick={clearSearch}>Clear</button>}
        </div>
      </form>
      <Status state={{ ...state, items: jobs }} empty={titleSearch ? 'No open roles match that title.' : 'There are no open roles right now.'} />
      <div className="careers-list">{jobs.map((career) => {
        const nextPath = `/careers?apply=${encodeURIComponent(career._id)}`;
        return <article key={career._id}>
          <div className="career-details"><p className="job-meta">{career.location} · {career.type}</p><h3>{career.title}</h3><p>{career.description}</p></div>
          <div className="career-actions">
            <button className="button" type="button" onClick={() => startApplication(career)}>{session().role === 'user' ? 'Apply' : 'Sign in to apply'} <span>→</span></button>
            {loginPromptFor === career._id && <p className="career-login-prompt" role="status">Sign in with a user account to apply. <Link to={`/login?next=${encodeURIComponent(nextPath)}`}>Sign in</Link> or <Link to={`/register?next=${encodeURIComponent(nextPath)}`}>create an account</Link>.</p>}
          </div>
        </article>;
      })}</div>
      {!state.loading && !state.error && state.pages > 1 && <nav className="career-pagination" aria-label="Career listings pagination">
        <button type="button" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>← Previous</button>
        <span>Page {page} of {state.pages} · {state.total} open roles</span>
        <button type="button" disabled={page >= state.pages} onClick={() => setPage((current) => current + 1)}>Next →</button>
      </nav>}
      {job && (
        <form className="form-panel application-form" onSubmit={apply}>
          <p className="section-kicker">Application</p><h2>Apply for {job.title}</h2>
          <div className="form-grid"><label>Name<input name="name" required /></label><label>Email<input name="email" type="email" required /></label></div>
          <div className="form-grid"><label>Phone<input name="phone" type="tel" /></label><label>Resume link<input name="resumeUrl" type="url" required /></label></div>
          <label>Cover letter<textarea name="coverLetter" rows="4" maxLength="5000" /></label>
          <button className="button" disabled={busy}>{busy ? 'Sending…' : 'Send application'}</button>
          <p role="status">{message}</p>
          {applicationIsTracked && <Link className="text-link" to="/dashboard#career-applications">View your application status <span>→</span></Link>}
        </form>
      )}
    </Page>
  );
}
