import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { services } from './data.js';
import { industryProfiles } from './industryData.js';
import { api, notificationMessage } from './auth.js';
import { editorialImages, heroImages, serviceImages } from './visuals.js';
import { isIllustrativeSample } from './contentLabels.js';

// Loads published records and keeps their existing API-driven content.
function Records({ path, title, field, kicker, to, action }) {
  const [state, setState] = useState({ loading: true, items: [] });
  useEffect(() => {
    let active = true;
    api(path).then((items) => { if (active) setState({ items: items.slice(0, 3) }); })
      .catch(() => { if (active) setState({ items: [], error: true }); });
    return () => { active = false; };
  }, [path]);
  const items = state.items || [];
  return (
    <section className={`records-section records-${path}`}>
      <div className="records-heading"><div><p className="section-kicker">{kicker}</p><h2>{title}</h2></div><Link className="text-link" to={to}>{action} <span>→</span></Link></div>
      {state.loading && <p className="records-message">Loading…</p>}
      {state.error && <p className="records-message">Couldn’t load this section. Please refresh.</p>}
      {!state.loading && !state.error && !items.length && <p className="records-message">Nothing published yet.</p>}
      {path === 'projects' && <div className="project-preview-grid">{items.map((i, index) => <article className="project-preview-card" key={i._id}>
        <Link className={`preview-visual preview-visual-${index % 3}`} to="/portfolio" aria-label={`View ${i.title} in our portfolio`}>{i.image ? <img src={i.image} alt={i.title} loading="lazy" /> : <span>{i.category || 'Sernite / Selected work'}</span>}<span className="preview-arrow">↗</span></Link>
        <div className="preview-copy"><p className="article-meta">{i.category || 'Selected work'}</p>{isIllustrativeSample(i) && <span className="sample-content-label">Illustrative demo</span>}<h3>{i.title}</h3><p>{i[field]}</p></div>
      </article>)}</div>}
      {path === 'testimonials' && <div className="home-testimonial-grid">{items.map((i) => <article key={i._id}><span className="quote-mark">“</span>{isIllustrativeSample(i) && <span className="sample-content-label">Illustrative demo · not a real endorsement</span>}<p>{i[field]}</p><div className="testimonial-person"><span>{i.name?.charAt(0) || 'S'}</span><div><strong>{i.name}</strong><small>{i.company}</small></div></div></article>)}</div>}
      {path === 'blogs' && <div className="blog-preview-grid">{items.map((i, index) => <article key={i._id}>
        <Link className={`blog-preview-image blog-preview-image-${index % 3}`} to={`/blog/${i._id}`}><img src={i.image || editorialImages[index % editorialImages.length]} alt={i.image ? '' : 'Technology editorial'} loading="lazy" /><span>INSIGHT / {i.category || 'TECHNOLOGY'}</span></Link>
        <div className="blog-preview-copy"><p className="article-meta">{i.category} {i.createdAt && `· ${new Date(i.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}`}</p>{isIllustrativeSample(i) && <span className="sample-content-label">Illustrative sample article</span>}<h3><Link to={`/blog/${i._id}`}>{i.title}</Link></h3><p>{i[field]}</p><Link className="text-link" to={`/blog/${i._id}`}>Read article →</Link></div>
      </article>)}</div>}
    </section>
  );
}

const ServiceList = ({ layout = 'grid', items = services }) => {
  const railRef = useRef(null);
  const [canScroll, setCanScroll] = useState({ previous: false, next: false });

  useEffect(() => {
    const rail = railRef.current;
    if (layout !== 'rail' || !rail) return undefined;
    const updateControls = () => setCanScroll({
      previous: rail.scrollLeft > 2,
      next: rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 2,
    });
    updateControls();
    rail.addEventListener('scroll', updateControls, { passive: true });
    window.addEventListener('resize', updateControls);
    return () => {
      rail.removeEventListener('scroll', updateControls);
      window.removeEventListener('resize', updateControls);
    };
  }, [layout]);

  function moveRail(direction) {
    const rail = railRef.current;
    const card = rail?.querySelector('.service-card');
    if (!rail || !card) return;
    const distance = (card.getBoundingClientRect().width + 20) * 2;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) rail.scrollLeft += direction * distance;
    else rail.scrollBy({ left: direction * distance, behavior: 'smooth' });
  }

  if (layout === 'rail') return (
    <div className="service-rail-shell">
      <div className="service-rail-controls">
        <span>01 — {String(items.length).padStart(2, '0')} / SERVICES</span>
        <div>
          <button type="button" aria-label="Previous services" disabled={!canScroll.previous} onClick={() => moveRail(-1)}>←</button>
          <button type="button" aria-label="Next services" disabled={!canScroll.next} onClick={() => moveRail(1)}>→</button>
        </div>
      </div>
      <div className="service-rail-track" ref={railRef} role="region" aria-label="Browse Sernite services" tabIndex={0}>
        {items.map((s, index) => <Link className="service-card service-rail-card" key={s.slug} to={`/services/${s.slug}`}>
          <span className="service-card-visual"><img src={serviceImages[s.slug]} alt="" loading="lazy" /><span className="service-number">{String(index + 1).padStart(2, '0')}</span></span>
          <span className="service-card-copy"><strong>{s.name}</strong><span>{s.problem.split('. ')[0]}.</span></span>
          <span className="service-rail-arrow" aria-hidden="true">↗</span>
        </Link>)}
      </div>
    </div>
  );

  return <div className="service-grid service-directory-grid">{items.map((s, index) => <Link className="service-card service-directory-card" key={s.slug} to={`/services/${s.slug}`}>
    <span className="service-directory-top"><span className="service-number">{String(index + 1).padStart(2, '0')}</span><span className="service-directory-icon"><img src={serviceImages[s.slug]} alt="" loading="lazy" /></span></span>
    <strong>{s.name}</strong><span className="service-directory-description">{s.problem}</span>
    <span className="service-directory-link">Explore service <i aria-hidden="true">→</i></span>
  </Link>)}</div>;
};
const Hero = ({ title, text, to = '/contact', action = 'Contact us', eyebrow = 'Technology partner' }) => (
  <section className="page-hero"><div className="hero-orbit" /><div className="hero-content"><p className="eyebrow"><span />{eyebrow}</p><h1>{title}</h1><p className="hero-lead">{text}</p><div className="hero-actions"><Link className="button" to={to}>{action}<span>→</span></Link><Link className="button button-ghost" to="/portfolio">View our work</Link></div></div></section>
);

const HomeHero = () => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(() => setActiveSlide((current) => (current + 1) % heroImages.length), 6500);
    return () => window.clearInterval(timer);
  }, [paused]);
  return (
  <section className="home-hero">
    <div className="home-hero-grid">
      <div className="home-hero-copy">
        <p className="eyebrow"><span />Product engineering · Custom software</p>
        <h1>Building Digital <em>Solutions</em> That Move Businesses Forward</h1>
        <p className="hero-lead">Custom software, web platforms, integrations and automation to help you operate smarter and scale faster.</p>
        <div className="hero-actions"><Link className="button" to="/quote">Discuss your project <span>→</span></Link><Link className="hero-work-link" to="/case-studies">View case studies <span>↗</span></Link></div>
        <div className="hero-proof"><span className="proof-mark">S.</span><p><strong>One accountable team.</strong><br />From first idea to what’s next.</p></div>
      </div>
      <div className="home-hero-visual">
        <img key={heroImages[activeSlide].src} src={heroImages[activeSlide].src} alt={heroImages[activeSlide].alt} fetchPriority="high" />
        <div className="hero-image-shade" aria-hidden="true" />
        <div className="hero-capability-stack" aria-label="Sernite capabilities">
          <article><span>01</span><div><strong>Strategy</strong><small>Start with a clear goal</small></div><i>↗</i></article>
          <article><span>02</span><div><strong>Design</strong><small>Make the experience clear</small></div><i>↗</i></article>
          <article><span>03</span><div><strong>Engineering</strong><small>Build for what comes next</small></div><i>↗</i></article>
        </div>
        <div className="hero-image-caption"><span className="live-dot" />PRODUCT, PLATFORM, PROGRESS</div>
        <div className="hero-slideshow-controls" aria-label="Homepage image controls">
          {heroImages.map((slide, index) => <button key={slide.src} className={index === activeSlide ? 'active' : ''} type="button" aria-label={`Show image ${index + 1}`} aria-pressed={index === activeSlide} onClick={() => setActiveSlide(index)} />)}
          <button className="slideshow-toggle" type="button" aria-label={paused ? 'Play image rotation' : 'Pause image rotation'} onClick={() => setPaused(!paused)}>{paused ? '▶' : 'Ⅱ'}</button>
        </div>
      </div>
    </div>
    <div className="hero-bottom-line"><span>Independent thinking. Practical technology.</span><span>SCROLL TO EXPLORE ↓</span></div>
  </section>
  );
};

const IndustriesPreview = () => (
  <section className="industries-preview">
    <div className="records-heading"><div><p className="section-kicker">Industries we serve</p><h2>Made for the way<br />your world works.</h2></div><Link className="text-link" to="/industries">Explore industries <span>→</span></Link></div>
    <div className="industry-grid">
      {industryProfiles.slice(0, 4).map((industry, index) => <Link className={`industry-card industry-card-${index + 1}`} key={industry.slug} to={`/industries/${industry.slug}`} aria-label={`Explore ${industry.title} capabilities`}>
        <img src={industry.image} alt="" loading="lazy" /><span className="industry-shade" /><span className="industry-index">0{index + 1} / SECTOR</span><span className="industry-copy"><small>{industry.line}</small><strong>{industry.title}</strong><i>↗</i></span>
      </Link>)}
    </div>
  </section>
);

const homeProcessSteps = [
  ['01', 'Understand', 'We learn your goals, challenges and users before choosing a solution.'],
  ['02', 'Build', 'We design and develop dependable software around the way your team works.'],
  ['03', 'Improve', 'We iterate, optimize and support the product as your needs change.'],
];

export const Home = () => (
  <>
    <HomeHero />
    <section className="trust-strip"><p>Technology for real business contexts</p><div><span>HEALTHCARE</span><span>FINANCIAL SERVICES</span><span>RETAIL</span><span>LOGISTICS</span><span>ENTERPRISE</span></div></section>
    <Records path="projects" title="Selected work" field="description" kicker="Work with purpose" to="/portfolio" action="Explore all work" />
    <section className="home-process">
      <div className="home-process-heading"><p className="section-kicker">A practical approach</p><h2>How we work</h2></div>
      <div className="home-process-steps">{homeProcessSteps.map(([number, title, description]) => <article key={number}><span>{number}</span><div><h3>{title}</h3><p>{description}</p></div></article>)}</div>
    </section>
    <section className="content-section intro-section"><div><p className="section-kicker">About Sernite</p><h2>We turn complex problems into dependable digital products.</h2></div><div className="intro-copy"><p>From the first workshop to launch and ongoing operations, Sernite brings strategy, design and engineering into one focused team.</p><Link className="text-link" to="/about">Discover our approach →</Link></div></section>
    <section className="content-section services-section"><div className="section-heading"><div><p className="section-kicker">Our expertise</p><h2>Technology that moves<br />your business forward.</h2></div><Link className="text-link" to="/services">Explore all services →</Link></div><ServiceList layout="rail" /></section>
    <section className="content-section why-section"><div className="why-panel"><p className="section-kicker light">Why Sernite</p><h2>Senior thinking.<br />Practical delivery.</h2><p>We keep every engagement close to the business outcome, with transparent decisions and visible progress.</p></div><div className="why-list">{[['01', 'One accountable team', 'Strategy, design and engineering work together from day one.'], ['02', 'Progress you can see', 'Short delivery cycles, regular demos and clear next steps.'], ['03', 'Built to last', 'Secure architecture and maintainable code are planned upfront.']].map(([n, h, p]) => <article key={n}><span>{n}</span><div><h3>{h}</h3><p>{p}</p></div></article>)}</div></section>
    <section className="tech-section"><div className="tech-heading"><p className="section-kicker">Technology expertise</p><h2>Purposeful tools.<br />Powerful outcomes.</h2><p>We choose the right tools for your goals—not the other way around.</p></div><div className="tech-marquee" aria-label="Technologies we work with"><div className="marquee-track"><div className="marquee-group">{['React', 'Node.js', 'MongoDB', 'Python', 'AWS', 'Kotlin', 'Swift', 'Docker'].map((tech) => <span key={tech}>{tech}<i>✳</i></span>)}</div><div className="marquee-group" aria-hidden="true">{['React', 'Node.js', 'MongoDB', 'Python', 'AWS', 'Kotlin', 'Swift', 'Docker'].map((tech) => <span key={tech}>{tech}<i>✳</i></span>)}</div></div></div></section>
    <IndustriesPreview />
    <Records path="testimonials" title="Good work. Good people." field="message" kicker="Client perspectives" to="/testimonials" action="More kind words" />
    <Records path="blogs" title="Ideas worth sharing." field="excerpt" kicker="Latest thinking" to="/blog" action="Visit the journal" />
    <section className="cta-section"><p className="section-kicker light">Start something important</p><h2>Have a challenge worth solving?</h2><p>Tell us what you want to change, build or improve.</p><Link className="button button-light" to="/quote">Start a project <span>→</span></Link></section>
  </>
);

const serviceProcessSteps = [
  ['01', 'Discover', 'Understand the business, requirements, users and challenges.'],
  ['02', 'Plan', 'Define the scope, technical approach and delivery roadmap.'],
  ['03', 'Design', 'Shape clear user journeys and interfaces around real needs.'],
  ['04', 'Develop', 'Build, test and prepare reliable digital solutions for launch.'],
  ['05', 'Support', 'Maintain, improve and optimize the product over time.'],
];

const technologyGroups = [
  ['Product experience', ['React', 'React Native', 'Flutter', 'Figma', 'FigJam']],
  ['Application engineering', ['Node.js', 'Java', 'Python', 'Kotlin', 'Swift']],
  ['Data & integration', ['PostgreSQL', 'MongoDB', 'Express', 'REST APIs', 'Firebase']],
  ['Cloud & delivery', ['AWS', 'Azure', 'Docker', 'Terraform', 'Shopify', 'Razorpay']],
];

const servicePrinciples = [
  ['01', 'Business-first thinking', 'We understand the problem before choosing the technology.'],
  ['02', 'Reliable engineering', 'Clear architecture and maintainability are part of the work from day one.'],
  ['03', 'Transparent communication', 'Defined milestones and regular progress keep decisions visible.'],
  ['04', 'Long-term support', 'We help teams maintain, improve and scale what we build.'],
];

const serviceTopic = (slug) => ({
  'android-app-development': 'Mobile',
  'ios-app-development': 'Mobile',
  'mobile-app-development': 'Mobile',
  'cloud-computing': 'Cloud & data',
  'ai-machine-learning': 'Cloud & data',
  'ui-ux-design': 'Product design',
  'ecommerce-development': 'Commerce',
  'crm-erp-development': 'Business systems',
  'software-development': 'Business systems',
})[slug] || 'Web';

export function Services() {
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState('All');
  const normalizedQuery = query.trim().toLowerCase();
  const topics = [...new Set(services.map((service) => serviceTopic(service.slug)))].sort();
  const visibleServices = services.filter((service) => (
    (topic === 'All' || serviceTopic(service.slug) === topic)
    && (!normalizedQuery || `${service.name} ${service.problem} ${service.features.join(' ')} ${serviceTopic(service.slug)}`.toLowerCase().includes(normalizedQuery))
  ));
  return (
  <>
    <section className="services-page-hero">
      <div className="services-page-hero-inner">
        <div className="services-page-copy">
          <p className="eyebrow"><span />Our services / What we do</p>
          <h1>Technology solutions built around your <em>business.</em></h1>
          <p>From custom software and web applications to mobile development, cloud infrastructure and intelligent automation, we build digital solutions that help businesses operate better and grow faster.</p>
          <div className="services-page-actions"><a className="button" href="#service-catalog">Explore our services <span>↓</span></a><Link className="button button-outline" to="/quote">Discuss your project <span>→</span></Link></div>
        </div>
        <div className="services-page-visual">
          <div className="services-product-frame">
            <div className="services-product-toolbar"><span><i /><i /><i /></span><strong>SERNITE / PRODUCT WORKSPACE</strong><span>OVERVIEW</span></div>
            <img src={serviceImages['software-development']} alt="Business analytics dashboard interface" fetchPriority="high" />
          </div>
          <p className="services-visual-caption">Software that fits your operation—not the other way around.</p>
        </div>
      </div>
      <div className="services-hero-bottom"><span>Strategy</span><i>·</i><span>Design</span><i>·</i><span>Engineering</span><i>·</i><span>Ongoing support</span></div>
    </section>

    <section className="content-section services-catalog" id="service-catalog">
      <div className="services-catalog-heading"><div><p className="section-kicker">Explore our capabilities</p><h2>The right expertise for what comes next.</h2></div><p>Choose a service to see what it can solve, how we work and what you can expect.</p></div>
      <div className="service-discovery">
        <label>Find a service<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search capabilities or challenges" /></label>
        <label>Topic<select value={topic} onChange={(event) => setTopic(event.target.value)}><option>All</option>{topics.map((item) => <option key={item}>{item}</option>)}</select></label>
        <p role="status">{visibleServices.length} of {services.length} services</p>
        <Link className="text-link" to="/project-fit">Not sure where to start? Try the project-fit guide <span>→</span></Link>
      </div>
      {visibleServices.length ? <ServiceList items={visibleServices} /> : <p className="resource-empty" role="status">No services match that search. Try another term.</p>}
    </section>

    <section className="content-section services-process-section">
      <div className="services-section-heading"><div><p className="section-kicker">From idea to implementation</p><h2>A clear process.<br />A dependable outcome.</h2></div><p>We keep every project focused on business goals, quality and long-term success.</p></div>
      <div className="services-process-grid">{serviceProcessSteps.map(([number, title, description]) => <article key={number}><span>{number}</span><div><h3>{title}</h3><p>{description}</p></div></article>)}</div>
    </section>

    <section className="services-technology-section">
      <div className="services-technology-inner"><div className="services-section-heading"><div><p className="section-kicker">Technology expertise</p><h2>Built with the right technology.</h2></div><p>We choose tools to fit the problem, your team and the product’s long-term needs.</p></div>
        <div className="technology-group-grid">{technologyGroups.map(([category, items]) => <article key={category}><h3>{category}</h3><div>{items.map((item) => <span key={item}>{item}</span>)}</div></article>)}</div>
      </div>
    </section>

    <section className="content-section services-principles-section">
      <div className="services-section-heading"><div><p className="section-kicker">Why Sernite</p><h2>More than development.<br />A technology partner.</h2></div><p>Thoughtful decisions, dependable engineering and a team that stays accountable to the outcome.</p></div>
      <div className="service-principles-grid">{servicePrinciples.map(([number, title, description]) => <article key={number}><span>{number}</span><h3>{title}</h3><p>{description}</p></article>)}</div>
    </section>

    <section className="services-page-cta"><div><p className="section-kicker light">Start with a conversation</p><h2>Have a project in mind?</h2><p>Let’s discuss your requirements and explore a practical next step for your business.</p></div><div><Link className="button button-light" to="/quote">Discuss your project <span>→</span></Link><Link className="services-contact-link" to="/contact">Contact our team</Link></div></section>
  </>
  );
}

const fitGoals = [
  { value: 'new-product', label: 'Build a website, app or digital product', services: ['web-development', 'mobile-app-development', 'ui-ux-design'] },
  { value: 'business-software', label: 'Replace manual work with business software', services: ['software-development', 'crm-erp-development'] },
  { value: 'existing-system', label: 'Improve or connect an existing system', services: ['software-development', 'cloud-computing', 'crm-erp-development'] },
  { value: 'commerce', label: 'Launch or improve online sales', services: ['ecommerce-development', 'web-development'] },
  { value: 'data-ai', label: 'Explore data, AI or automation', services: ['ai-machine-learning', 'software-development'] },
  { value: 'not-sure', label: 'I’m still defining the problem', services: ['ui-ux-design', 'software-development'] },
];

const fitStages = [
  ['planning', 'We are still shaping the idea'],
  ['building', 'We are ready to build'],
  ['improving', 'We have something to improve'],
];

export function ProjectFitGuide() {
  const [goal, setGoal] = useState('');
  const [stage, setStage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const recommendations = submitted
    ? services.filter((service) => fitGoals.find((option) => option.value === goal)?.services.includes(service.slug))
    : [];
  return <section className="project-fit-page">
    <header className="project-fit-heading"><p className="eyebrow"><span />Project fit / A starting point</p><h1>Find a useful place to start.</h1><p>This short guide connects your goal to relevant Sernite capabilities. It is not a proposal, scope or estimate.</p></header>
    <div className="project-fit-grid">
      <form className="project-fit-form" onSubmit={(event) => { event.preventDefault(); setSubmitted(true); }}>
        <fieldset><legend><span>01</span> What are you trying to accomplish?</legend>{fitGoals.map((option) => <label className="fit-choice" key={option.value}><input type="radio" name="goal" value={option.value} required checked={goal === option.value} onChange={() => { setGoal(option.value); setSubmitted(false); }} /><span>{option.label}</span></label>)}</fieldset>
        <fieldset><legend><span>02</span> Where are you in the process?</legend>{fitStages.map(([value, label]) => <label className="fit-choice" key={value}><input type="radio" name="stage" value={value} required checked={stage === value} onChange={() => { setStage(value); setSubmitted(false); }} /><span>{label}</span></label>)}</fieldset>
        <button className="button" type="submit">See relevant services <span>→</span></button>
      </form>
      <aside className="project-fit-results" aria-live="polite">
        {!submitted ? <><p className="section-kicker">A practical guide, not a sales quiz</p><h2>Start with the problem—not a package.</h2><p>Your choices help narrow the capabilities worth exploring. The right approach still depends on your constraints, users and existing systems.</p></> : <>
          <p className="section-kicker">Based on your selections</p><h2>{recommendations.length ? 'Capabilities to explore' : 'Let’s start with a conversation'}</h2><p>{fitStages.find(([value]) => value === stage)?.[1]}. These services may be relevant; our team can help clarify the scope.</p>
          <div className="fit-recommendations">{recommendations.map((service) => <Link to={`/services/${service.slug}`} key={service.slug}><span>{service.name}</span><i aria-hidden="true">↗</i></Link>)}</div>
          <Link className="button" to="/quote">Share a project brief <span>→</span></Link>
        </>}
        <p className="project-fit-note">Recommendations are based only on the information selected here. No project outcome or price is implied.</p>
      </aside>
    </div>
  </section>;
}

const relatedTerms = {
  'web-development': ['web', 'website', 'frontend', 'react'],
  'software-development': ['software', 'platform', 'workflow', 'enterprise'],
  'mobile-app-development': ['mobile', 'app', 'ios', 'android'],
  'android-app-development': ['android', 'kotlin', 'mobile'],
  'ios-app-development': ['ios', 'iphone', 'swift', 'mobile'],
  'cloud-computing': ['cloud', 'aws', 'azure', 'infrastructure'],
  'ai-machine-learning': ['ai', 'machine learning', 'model', 'python', 'data'],
  'ui-ux-design': ['design', 'ux', 'ui', 'product', 'figma'],
  'ecommerce-development': ['ecommerce', 'e-commerce', 'shop', 'retail', 'commerce'],
  'crm-erp-development': ['crm', 'erp', 'management', 'inventory', 'enterprise'],
};

function RelatedProjects({ service }) {
  const [state, setState] = useState({ loading: true, items: [] });
  useEffect(() => {
    let current = true;
    setState({ loading: true, items: [] });
    api('projects')
      .then((projects) => {
        const terms = relatedTerms[service.slug] || [];
        const related = projects.filter((project) => {
          const searchable = [project.title, project.category, project.description, ...(project.technologies || [])]
            .filter(Boolean).join(' ').toLowerCase();
          return terms.some((term) => searchable.includes(term));
        }).slice(0, 3);
        if (current) setState({ loading: false, items: related });
      })
      .catch(() => {
        if (current) setState({ loading: false, items: [], error: true });
      });
    return () => { current = false; };
  }, [service.slug]);

  return (
    <section className="service-related content-section">
      <div className="records-heading"><div><p className="section-kicker">Related work</p><h2>Applied to real challenges.</h2></div><Link className="text-link" to="/portfolio">Explore our portfolio <span>→</span></Link></div>
      {state.loading && <p className="records-message" role="status">Finding related work…</p>}
      {state.error && <p className="records-message" role="status">Related work is unavailable right now. You can still browse our portfolio.</p>}
      {!state.loading && !state.error && !state.items.length && <p className="records-message">No directly related projects are published yet. Browse our portfolio for more of our work.</p>}
      {!!state.items.length && <div className="related-project-grid">{state.items.map((project) => <article className="related-project-card" key={project._id}>
        <Link className="related-project-image" to="/portfolio">{project.image ? <img src={project.image} alt={project.title} loading="lazy" /> : <span>{project.category || service.name}</span>}<i>↗</i></Link>
        <div><p className="article-meta">{project.category || service.name}</p><h3>{project.title}</h3><p>{project.description}</p></div>
      </article>)}</div>}
    </section>
  );
}

function RelatedIndustries({ service }) {
  const industries = industryProfiles.filter((industry) => industry.services.includes(service.slug));
  if (!industries.length) return null;

  return <section className="content-section service-industry-section">
    <div className="records-heading"><div><p className="section-kicker">Industry context</p><h2>Where this capability may fit.</h2></div><Link className="text-link" to="/industries">Explore industries <span>→</span></Link></div>
    <p className="service-industry-note">These are common areas to explore, not claims about completed client work.</p>
    <div className="service-industry-grid">{industries.map((industry) => <Link className="service-industry-card" key={industry.slug} to={`/industries/${industry.slug}`}><span>{industry.line}</span><strong>{industry.title}</strong><p>{industry.cardDescription}</p><i aria-hidden="true">↗</i></Link>)}</div>
  </section>;
}

export function Service() {
  const { slug } = useParams();
  const s = services.find((x) => x.slug === slug);
  if (!s) return <NotFound />;
  return (
    <>
      <section className="service-hero service-hero-editorial"><div className="service-hero-main"><p className="eyebrow"><span />Sernite services / {String(services.indexOf(s) + 1).padStart(2, '0')}</p><h1>{s.name}</h1><Link className="button" to={`/quote?service=${encodeURIComponent(s.name)}`}>Request a quote <span>→</span></Link></div><div className="service-hero-visual" aria-hidden="true"><img src={serviceImages[s.slug]} alt="" fetchPriority="high" /><span className="service-image-label">SERNITE / {s.name.toUpperCase()}</span></div></section>
      <section className="service-overview-section">
        <div className="service-overview-panel">
          <nav className="service-overview-nav" aria-label="Technology services">
            <p className="section-kicker">Our services</p>
            {services.map((item) => <Link className={item.slug === s.slug ? 'active' : ''} aria-current={item.slug === s.slug ? 'page' : undefined} key={item.slug} to={`/services/${item.slug}`}><strong>{item.name}</strong><i>↗</i></Link>)}
          </nav>
          <div className="service-overview-copy">
            <p className="section-kicker">Service overview / The business challenge</p>
            <h2>Make {s.name.toLowerCase()} work for your business.</h2>
            <p>{s.problem}</p>
            <Link className="text-link" to={`/quote?service=${encodeURIComponent(s.name)}`}>Discuss this service <span>→</span></Link>
          </div>
          <aside className="service-overview-cta">
            <p className="section-kicker light">A good place to start</p>
            <h2>Let’s make the next step clear.</h2>
            <p>Talk through your goals, priorities and what a practical first step could look like.</p>
            <Link to={`/quote?service=${encodeURIComponent(s.name)}`}>Discuss your project <span>→</span></Link>
          </aside>
        </div>
      </section>
      <section className="content-section split-feature"><div><p className="section-kicker">The deliverables</p><h2>Built around your<br />operational goals.</h2><p className="service-section-intro">A practical scope designed to solve the problem, fit your team and support what comes next.</p></div><div className="feature-list">{s.features.map((f, i) => <article key={f}><span>{String(i + 1).padStart(2, '0')}</span><h3>{f}</h3></article>)}</div></section>
      <section className="content-section service-benefits"><div className="service-benefits-layout"><div className="service-benefits-heading"><p className="section-kicker">Business outcomes / 03</p><h2>Designed to make a difference.</h2><p>Success means making a measurable difference to the people and processes behind the product.</p><span className="outcome-signature">OUTCOMES, NOT OUTPUTS <i>↗</i></span></div><div className="benefit-grid">{s.benefits.map((benefit, i) => <article className="benefit-card" key={benefit.title}><span className="benefit-index">0{i + 1}</span><div><h3>{benefit.title}</h3><p>{benefit.detail}</p></div><span className="benefit-arrow" aria-hidden="true">↗</span></article>)}</div></div></section>
      <section className="content-section dark-process"><div className="process-section-heading"><div><p className="section-kicker light">Our approach / 04</p><h2>A clear path from idea to impact.</h2><p className="process-intro">A focused workflow, with the right decisions made together at every stage.</p></div><span className="process-orbit" aria-hidden="true"><i>→</i></span></div><div className="process-grid">{s.steps.map((step, i) => <article className="process-card" key={step}><div className="process-card-top"><span>PHASE 0{i + 1}</span><span className="process-number">0{i + 1}</span></div><div className="process-card-body"><h3>{step}</h3><p>{s.stepDetails[i]}</p></div><div className="process-progress"><span style={{ width: `${((i + 1) / s.steps.length) * 100}%` }} /></div></article>)}</div></section>
      <section className="content-section tech-callout"><p className="section-kicker">Technology & tools</p><h2>Chosen for your requirements.</h2><p>We select tools based on scale, team capability and long-term maintainability—not trends.</p><div className="service-tech-tags">{s.tech.split(', ').map((tech) => <span key={tech}>{tech}</span>)}</div></section>
      <RelatedIndustries service={s} />
      <RelatedProjects service={s} />
      <section className="service-cta"><div><p className="section-kicker light">Ready to move forward?</p><h2>Let’s solve the right problem.</h2><p>Tell us what your team needs. We’ll help you shape a practical next step.</p></div><Link className="button button-light" to={`/quote?service=${encodeURIComponent(s.name)}`}>Request a quote <span>→</span></Link></section>
    </>
  );
}

export function Contact() {
  const [status, setStatus] = useState({});
  async function send(e) {
    e.preventDefault();
    const form = e.target;
    setStatus({ busy: true });
    try {
      const data = await api('contacts', 'POST', Object.fromEntries(new FormData(form)));
      form.reset();
      setStatus({ text: `Message sent. We will reply by email.${notificationMessage(data.notifications)}` });
    } catch (err) {
      const reason = err instanceof TypeError
        ? 'Cannot reach the server. Check that the backend is running and VITE_API_URL points to it.'
        : err.message;
      setStatus({ text: `Message not sent: ${reason}` });
    } finally {
      setStatus((current) => ({ ...current, busy: false }));
    }
  }
  return (
    <section className="contact-layout contact-page">
      <header className="contact-page-heading"><p className="eyebrow"><span />Contact Sernite / Start here</p><h1>Let’s make the next step clear.</h1><p>Tell us what you’re building, improving or working through. We’ll help you find the right conversation.</p></header>
      <div className="contact-content-grid">
        <form className="form-panel contact-form-panel" onSubmit={send}>
          <div className="form-intro"><div><span>SEND A MESSAGE <i>01 / 01</i></span><h2>How can we help?</h2></div><p>Share a few details and our team will follow up.</p></div>
          <div className="form-grid"><label>Name<input name="name" required maxLength="200" placeholder="Your name" /></label><label>Email<input name="email" type="email" required placeholder="you@company.com" /></label></div>
          <div className="form-grid"><label>Phone<input name="phone" type="tel" placeholder="+91" /></label><label>Subject<input name="subject" required maxLength="200" placeholder="What can we help with?" /></label></div>
          <label>Message<textarea name="message" rows="5" required placeholder="Tell us about the project, goals and timeline..." /></label>
          <button className="button" disabled={status.busy}>{status.busy ? 'Sending…' : 'Send message'}<span>→</span></button>
          <p className="form-status" role="status">{status.text}</p>
          <p className="form-privacy-note"><span>◆</span> Your message is shared only with the Sernite team.</p>
        </form>
        <aside className="contact-info-panel">
          <div><p className="section-kicker light">A real conversation</p><h2>We’re here to help you move forward.</h2><p>Tell us where you are today and what you want to make possible.</p></div>
          <div className="contact-info-methods"><a href="mailto:hello@sernite.com"><span>Email our team</span><strong>hello@sernite.com <i>↗</i></strong></a><div><span>Typical response</span><strong>Within one business day</strong></div></div>
          <div className="contact-info-bottom"><p>Product strategy · Design · Engineering</p><div className="social-links" aria-label="Sernite social links"><a href="https://www.linkedin.com/search/results/companies/?keywords=Sernite" target="_blank" rel="noreferrer">LinkedIn <span>↗</span></a><a href="https://github.com/search?q=sernite&type=orgs" target="_blank" rel="noreferrer">GitHub <span>↗</span></a></div></div>
        </aside>
      </div>
    </section>
  );
}

export const NotFound = () => <Hero title="Page not found" text="Check the address or go back to the home page." to="/" action="Go home" />;
