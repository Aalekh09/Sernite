import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { services } from './data.js';
import { api, notificationMessage } from './auth.js';
import { editorialImages } from './visuals.js';
import { estimateReadingMinutes, parseArticleContent } from './blogContent.js';
import { isIllustrativeSample } from './contentLabels.js';

function useData(path) {
  const [state, setState] = useState({ loading: true });
  useEffect(() => {
    setState({ loading: true });
    let active = true;
    api(path).then((data) => { if (active) setState({ data }); })
      .catch(() => { if (active) setState({ error: true }); });
    return () => { active = false; };
  }, [path]);
  return state;
}
const Note = ({ state, empty }) => <p role="status">{state.loading ? 'Loading…' : state.error ? 'Couldn’t load. Please refresh.' : state.data?.length === 0 ? empty : ''}</p>;
const date = (d) => new Date(d).toLocaleDateString('en-IN', { dateStyle: 'medium' });

export function Blog() {
  const state = useData('blogs');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const articles = state.data || [];
  const categories = [...new Set(articles.map((article) => article.category).filter(Boolean))].sort();
  const normalizedSearch = search.trim().toLowerCase();
  const visibleArticles = articles.filter((article) => (
    (category === 'All' || article.category === category)
    && (!normalizedSearch || [article.title, article.excerpt, article.category, article.author, article.content].some((value) => value?.toLowerCase().includes(normalizedSearch)))
  ));
  return (
    <><section className="inner-hero editorial-hero"><div><p className="eyebrow"><span />Sernite journal</p><h1>Ideas, signals and<br />practical thinking.</h1><p>Notes on technology, product strategy and digital operations.</p></div><img src={editorialImages[1]} alt="A team sharing ideas in a working session" fetchPriority="high" /></section>
    <section className="content-section">
      <Note state={state} empty="No posts published yet." />
      {!state.loading && !state.error && articles.length > 0 && <div className="resource-filters" aria-label="Filter articles">
        <label>Search articles<input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Title, topic, or author" /></label>
        <label>Topic<select value={category} onChange={(event) => setCategory(event.target.value)}><option>All</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
        <p role="status">{visibleArticles.length} {visibleArticles.length === 1 ? 'article' : 'articles'}</p>
      </div>}
      {!state.loading && !state.error && articles.length > 0 && !visibleArticles.length && <p className="resource-empty" role="status">No articles match those filters. Try another search or topic.</p>}
      <div className="blog-grid">{visibleArticles.map((b) => (
        <article key={b._id}><Link className="blog-card-image" to={`/blog/${b._id}`}><img src={b.image || editorialImages[0]} alt={b.image ? b.title : 'Technology editorial'} loading="lazy" /></Link><p className="article-meta">{b.category} · {date(b.createdAt)} · {estimateReadingMinutes(b.content)} min read</p>{isIllustrativeSample(b) && <span className="sample-content-label">Illustrative sample article</span>}<h2><Link to={`/blog/${b._id}`}>{b.title}</Link></h2><p>{b.excerpt}</p><Link className="text-link" to={`/blog/${b._id}`}>Read article →</Link></article>
      ))}</div>
    </section></>
  );
}

export function BlogDetails() {
  const { id } = useParams();
  const state = useData(`blogs/${id}`);
  const b = state.data;
  return (
    <section className="article-layout">
      <Link className="back-link" to="/blog">← Back to insights</Link>
      <Note state={state} />
      {b && <article className="article-content">
        <p className="article-meta">{b.category} · {date(b.createdAt)} {b.author && `· ${b.author}`} · {estimateReadingMinutes(b.content)} min read</p>
        {isIllustrativeSample(b) && <p className="sample-content-label">Illustrative sample article · not published client advice</p>}
        <h1>{b.title}</h1>
        {b.excerpt && <p className="article-deck">{b.excerpt}</p>}
        <img src={b.image || editorialImages[0]} alt={b.image ? b.title : 'Technology editorial'} />
        <div className="article-body">{parseArticleContent(b.content).map((block, index) => {
          if (block.type === 'heading') return <h2 key={index}>{block.text}</h2>;
          if (block.type === 'subheading') return <h3 key={index}>{block.text}</h3>;
          if (block.type === 'list') return <ul key={index}>{block.items.map((item) => <li key={item}>{item}</li>)}</ul>;
          return <p key={index}>{block.text}</p>;
        })}</div>
        <footer className="article-footer"><span>Written by {b.author || 'Sernite Editorial'}</span><Link className="text-link" to="/quote">Discuss a project with our team <span>→</span></Link></footer>
      </article>}
    </section>
  );
}

export function Testimonials() {
  const state = useData('testimonials');
  return (
    <><section className="inner-hero editorial-hero testimonial-hero"><div><p className="eyebrow"><span />Client perspective</p><h1>Work that earns<br />lasting trust.</h1><p>What teams say about partnering with Sernite.</p></div><img src={editorialImages[3]} alt="A collaborative workspace for a project team" fetchPriority="high" /></section>
    <section className="content-section">
      <Note state={state} empty="No testimonials published yet." />
      <div className="testimonial-grid">{state.data?.map((t) => <article key={t._id}><span className="quote-mark">“</span><p>{t.message}</p><div><strong>{t.name}</strong><small>{t.company}{t.rating && ` · ${t.rating}/5`}</small></div></article>)}</div>
    </section></>
  );
}

const faqs = [
  ['How long does a project take?', 'It depends on scope. We give a timeline after reviewing your requirements.', 'Planning'],
  ['How is the cost decided?', 'By features, complexity and timeline. Send a quote request for an estimate.', 'Planning'],
  ['Do you support projects after launch?', 'Support and maintenance can be included in the project agreement.', 'Delivery'],
  ['Can you improve an existing system?', 'Yes. We start by reviewing the current code and infrastructure.', 'Engineering'],
  ['What do you need to begin?', 'Your goals, your users, key features and any deadline.', 'Planning'],
];
export function Faq() {
  const [search, setSearch] = useState('');
  const [topic, setTopic] = useState('All');
  const query = search.trim().toLowerCase();
  const topics = [...new Set(faqs.map(([, , category]) => category))].sort();
  const visibleFaqs = faqs.filter(([question, answer, category]) => (
    (topic === 'All' || category === topic) && (!query || `${question} ${answer} ${category}`.toLowerCase().includes(query))
  ));
  return <section className="faq-layout">
    <div><p className="eyebrow"><span />FAQ</p><h1>Questions,<br />answered clearly.</h1><p>Still need help?</p><Link className="text-link" to="/contact">Talk to our team →</Link></div>
    <div>
      <div className="faq-discovery"><label className="faq-search">Search questions<input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Type a topic or question" /></label><label className="faq-topic-filter">Topic<select value={topic} onChange={(event) => setTopic(event.target.value)}><option>All</option>{topics.map((item) => <option key={item}>{item}</option>)}</select></label></div>
      <p className="resource-result-count" role="status">{visibleFaqs.length} {visibleFaqs.length === 1 ? 'answer' : 'answers'}</p>
      <div className="faq-list">{visibleFaqs.map(([q, a, category]) => <details key={q}><summary>{q}<span>{category}</span></summary><p>{a}</p></details>)}</div>
      {!visibleFaqs.length && <p className="resource-empty" role="status">No answers match that search. Try another term or contact our team.</p>}
    </div>
  </section>;
}

function QuoteServiceSelect({ value, onChange, triggerRef }) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(Math.max(0, services.findIndex((service) => service.name === value)));
  const rootRef = useRef(null);
  const selectedIndex = services.findIndex((service) => service.name === value);

  useEffect(() => {
    if (!open) return undefined;
    function closeOnOutsideClick(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', closeOnOutsideClick);
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
  }, [open]);

  function toggle() {
    if (!open) setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen((current) => !current);
  }

  function choose(index) {
    onChange(services[index].name);
    setActiveIndex(index);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function handleKeyDown(event) {
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      setOpen(false);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!open) {
        setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
        setOpen(true);
      } else setActiveIndex((index) => (index + 1) % services.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) {
        setActiveIndex(selectedIndex >= 0 ? selectedIndex : services.length - 1);
        setOpen(true);
      } else setActiveIndex((index) => (index - 1 + services.length) % services.length);
    } else if (open && event.key === 'Home') {
      event.preventDefault();
      setActiveIndex(0);
    } else if (open && event.key === 'End') {
      event.preventDefault();
      setActiveIndex(services.length - 1);
    } else if (open && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      choose(activeIndex);
    }
  }

  return (
    <div className="quote-service-field">
      <span id="quote-service-label">Service</span>
      <div className="quote-service-select" ref={rootRef} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
        <input type="hidden" name="service" value={value} />
        <button ref={triggerRef} id="quote-service-trigger" type="button" className="quote-service-trigger" role="combobox" aria-labelledby="quote-service-label quote-service-value" aria-haspopup="listbox" aria-expanded={open} aria-controls="quote-service-options" aria-activedescendant={open ? `quote-service-option-${services[activeIndex].slug}` : undefined} aria-required="true" onClick={toggle} onKeyDown={handleKeyDown}>
          <span id="quote-service-value" className={value ? '' : 'is-placeholder'}>{value || 'Choose a service'}</span>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 7.5 5 5 5-5" /></svg>
        </button>
        <div className="quote-service-options" id="quote-service-options" role="listbox" aria-label="Available services" hidden={!open}>
          {services.map((service, index) => {
            const selected = value === service.name;
            return <button type="button" tabIndex={-1} className={`quote-service-option${selected ? ' is-selected' : ''}${activeIndex === index ? ' is-active' : ''}`} id={`quote-service-option-${service.slug}`} role="option" aria-selected={selected} key={service.slug} onMouseEnter={() => setActiveIndex(index)} onClick={() => choose(index)}><span>{service.name}</span>{selected && <i aria-hidden="true">✓</i>}</button>;
          })}
        </div>
      </div>
    </div>
  );
}

export function Quote() {
  const [params] = useSearchParams();
  const requestedService = params.get('service') || '';
  const initialService = services.find((service) => service.name === requestedService)?.name || '';
  const [brief, setBrief] = useState({ service: initialService, budget: '', timeline: '', details: '', name: '', email: '', phone: '', company: '' });
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const serviceTriggerRef = useRef(null);
  function updateBrief(event) {
    setBrief((current) => ({ ...current, [event.target.name]: event.target.value }));
  }
  async function submit(event) {
    event.preventDefault();
    if (step === 1) {
      if (!brief.service) {
        setMessage('Please choose a service before continuing.');
        serviceTriggerRef.current?.focus();
        return;
      }
      setMessage('');
      setStep(2);
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      const data = await api('inquiries', 'POST', brief);
      setBrief({ service: initialService, budget: '', timeline: '', details: '', name: '', email: '', phone: '', company: '' });
      setStep(1);
      setMessage(`Quote request sent. We will reply by email.${notificationMessage(data.notifications)}`);
    } catch (err) {
      setMessage(`Request not sent: ${err.message}`);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="contact-layout contact-page quote-page">
      <header className="contact-page-heading">
        <p className="eyebrow"><span />Project inquiry / Start here</p>
        <h1>Let’s talk about your project.</h1>
        <p>Tell us what you’re building, improving or working through. We’ll help you find the right conversation.</p>
        <div className="quote-alternative-links"><Link className="text-link" to="/project-fit">Not sure which service fits? Use the project-fit guide <span>→</span></Link><Link className="text-link" to="/consultation">Prefer a conversation first? Request a time <span>→</span></Link></div>
      </header>
      <div className="contact-content-grid">
        <form className="form-panel contact-form-panel quote-form-panel guided-brief-form" onSubmit={submit}>
          <div className="guided-brief-progress" aria-label={`Step ${step} of 2`}><span>PROJECT BRIEF</span><strong>0{step} <i>/ 02</i></strong><div><span style={{ width: `${step * 50}%` }} /></div></div>
          {step === 1 ? <>
            <div className="form-intro"><div><span>01 / PROJECT</span><h2>What are you looking to do?</h2></div><p>Start with the problem, your goals and the timing you have in mind.</p></div>
            <QuoteServiceSelect value={brief.service} triggerRef={serviceTriggerRef} onChange={(service) => { setBrief((current) => ({ ...current, service })); setMessage(''); }} />
            <div className="form-grid"><label>Budget range <span className="optional-label">Optional</span><input name="budget" value={brief.budget} onChange={updateBrief} placeholder="Approximate range" /></label><label>Target timeline <span className="optional-label">Optional</span><input name="timeline" value={brief.timeline} onChange={updateBrief} placeholder="e.g. planning, this quarter" /></label></div>
            <label>Project details<textarea name="details" rows="5" required value={brief.details} onChange={updateBrief} placeholder="Goals, audience, existing systems and the challenge to solve..." /></label>
            <button className="button" type="submit">Continue to your details <span>→</span></button>
          </> : <>
            <div className="form-intro"><div><span>02 / CONTACT & REVIEW</span><h2>Where should we follow up?</h2></div><p>Review your brief, add your contact details and send when you’re ready.</p></div>
            <div className="brief-review"><div><span>Your brief</span><button type="button" onClick={() => setStep(1)}>Edit brief</button></div><strong>{brief.service}</strong><p>{brief.details}</p><small>{[brief.budget && `Budget: ${brief.budget}`, brief.timeline && `Timeline: ${brief.timeline}`].filter(Boolean).join(' · ') || 'No budget or timeline provided'}</small></div>
            <div className="form-grid"><label>Name<input name="name" autoComplete="name" required value={brief.name} onChange={updateBrief} placeholder="Your name" /></label><label>Email<input name="email" type="email" autoComplete="email" required value={brief.email} onChange={updateBrief} placeholder="you@company.com" /></label></div>
            <div className="form-grid"><label>Phone <span className="optional-label">Optional</span><input name="phone" type="tel" autoComplete="tel" value={brief.phone} onChange={updateBrief} placeholder="+91" /></label><label>Company <span className="optional-label">Optional</span><input name="company" autoComplete="organization" value={brief.company} onChange={updateBrief} placeholder="Company name" /></label></div>
            <div className="guided-brief-actions"><button className="tab" type="button" onClick={() => setStep(1)}>← Back</button><button className="button" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send project brief'}<span>→</span></button></div>
          </>}
          <p className="form-status" role={message.startsWith('Request not sent') ? 'alert' : 'status'}>{message}</p>
          <p className="form-privacy-note"><span aria-hidden="true">◆</span> Your project details are only used to respond to this inquiry.</p>
        </form>
        <aside className="contact-info-panel quote-info-panel">
          <div><p className="section-kicker light">What happens next</p><h2>From first brief to a clearer plan.</h2><p>A practical conversation about your goals, the right approach and what to do next.</p></div>
          <div className="contact-info-methods">
            <div><span>01 / We listen</span><strong>Understand your goals</strong></div>
            <div><span>02 / We respond</span><strong>Discuss scope and next steps</strong></div>
            <a href="mailto:hello@sernite.com"><span>Prefer email?</span><strong>hello@sernite.com <i>↗</i></strong></a>
          </div>
          <div className="contact-info-bottom"><p>Product strategy · Design · Engineering</p><div className="social-links" aria-label="Sernite social links"><a href="https://www.linkedin.com/search/results/companies/?keywords=Sernite" target="_blank" rel="noreferrer">LinkedIn <span>↗</span></a><a href="https://github.com/search?q=sernite&type=orgs" target="_blank" rel="noreferrer">GitHub <span>↗</span></a></div></div>
        </aside>
      </div>
    </section>
  );
}

const meetingTimes = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00'];

export function Consultation() {
  const timezoneDefault = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const today = new Date();
  const minDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const [timezone, setTimezone] = useState(timezoneDefault);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    setBusy(true);
    setMessage('');
    try {
      const result = await api('meeting-requests', 'POST', body);
      form.reset();
      setTimezone(timezoneDefault);
      const emailStatus = result.notifications?.submitter;
      const emailNote = emailStatus === 'sent' ? ' A receipt email was sent; the meeting time is still pending confirmation.'
        : emailStatus === 'not_configured' ? ' Email receipts are not configured yet.'
          : emailStatus === 'failed' ? ' The request was saved, but the receipt email could not be sent.'
            : '';
      setMessage(`Consultation request received. Your preferred time is not confirmed until our team replies.${emailNote}`);
    } catch (error) {
      setMessage(`Request not sent: ${error.message}`);
    } finally {
      setBusy(false);
    }
  }

  return <section className="contact-layout contact-page consultation-page">
    <header className="contact-page-heading">
      <p className="eyebrow"><span />Consultation / Request a time</p>
      <h1>Make time for a useful conversation.</h1>
      <p>Share a preferred date and time. We’ll confirm availability by email—this request does not reserve a calendar slot.</p>
    </header>
    <div className="contact-content-grid">
      <form className="form-panel contact-form-panel consultation-form" onSubmit={submit}>
        <div className="form-intro"><div><span>CONSULTATION REQUEST</span><h2>When would suit you?</h2></div><p>Choose your local timezone so we can coordinate clearly.</p></div>
        <div className="form-grid"><label>Name<input name="name" autoComplete="name" required placeholder="Your name" /></label><label>Email<input name="email" type="email" autoComplete="email" required placeholder="you@company.com" /></label></div>
        <label>Phone <span className="optional-label">Optional</span><input name="phone" type="tel" autoComplete="tel" placeholder="+91" /></label>
        <div className="form-grid"><label>Preferred date<input name="preferredDate" type="date" min={minDate} required /></label><label>Preferred time<input name="preferredTime" type="time" list="consultation-times" required /><datalist id="consultation-times">{meetingTimes.map((time) => <option value={time} key={time} />)}</datalist></label></div>
        <label>Timezone<input name="timezone" required maxLength={100} value={timezone} onChange={(event) => setTimezone(event.target.value)} /></label>
        <label>What would you like to discuss? <span className="optional-label">Optional</span><textarea name="topics" rows="4" placeholder="Project goals, questions or context" /></label>
        <button className="button" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Request consultation'}<span>→</span></button>
        <p className="form-status" role={message.startsWith('Request not sent') ? 'alert' : 'status'}>{message}</p>
      </form>
      <aside className="contact-info-panel consultation-info-panel"><p className="section-kicker light">A good first meeting</p><h2>Bring the question you’re trying to answer.</h2><p>We’ll use the conversation to understand your context and agree on a useful next step. No estimate or delivery commitment is implied by this request.</p><Link to="/quote">Prefer to send a project brief? <span>→</span></Link></aside>
    </div>
  </section>;
}
