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
  return (
    <><section className="inner-hero editorial-hero"><div><p className="eyebrow"><span />Sernite journal</p><h1>Ideas, signals and<br />practical thinking.</h1><p>Notes on technology, product strategy and digital operations.</p></div><img src={editorialImages[1]} alt="A team sharing ideas in a working session" fetchPriority="high" /></section>
    <section className="content-section">
      <Note state={state} empty="No posts published yet." />
      <div className="blog-grid">{state.data?.map((b) => (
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
  ['How long does a project take?', 'It depends on scope. We give a timeline after reviewing your requirements.'],
  ['How is the cost decided?', 'By features, complexity and timeline. Send a quote request for an estimate.'],
  ['Do you support projects after launch?', 'Support and maintenance can be included in the project agreement.'],
  ['Can you improve an existing system?', 'Yes. We start by reviewing the current code and infrastructure.'],
  ['What do you need to begin?', 'Your goals, your users, key features and any deadline.'],
];
export const Faq = () => <section className="faq-layout"><div><p className="eyebrow"><span />FAQ</p><h1>Questions,<br />answered clearly.</h1><p>Still need help?</p><Link className="text-link" to="/contact">Talk to our team →</Link></div><div className="faq-list">{faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>;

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
  const [service, setService] = useState(initialService);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const serviceTriggerRef = useRef(null);
  async function send(e) {
    e.preventDefault();
    if (!service) {
      setMessage('Please choose a service before sending your request.');
      serviceTriggerRef.current?.focus();
      return;
    }
    const form = e.target;
    setBusy(true);
    setMessage('');
    try {
      const data = await api('inquiries', 'POST', Object.fromEntries(new FormData(form)));
      form.reset();
      setService(initialService);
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
      </header>
      <div className="contact-content-grid">
        <form className="form-panel contact-form-panel quote-form-panel" onSubmit={send}>
          <div className="form-intro"><div><span>PROJECT BRIEF <i>01 / 01</i></span><h2>Tell us a little more.</h2></div><p>Share the essentials and our team will follow up with the right questions.</p></div>
          <div className="form-grid"><label>Name<input name="name" required placeholder="Your name" /></label><label>Email<input name="email" type="email" required placeholder="you@company.com" /></label></div>
          <div className="form-grid"><label>Phone<input name="phone" type="tel" placeholder="+91" /></label><label>Company<input name="company" placeholder="Company name" /></label></div>
          <div className="form-grid"><QuoteServiceSelect value={service} triggerRef={serviceTriggerRef} onChange={(nextService) => { setService(nextService); setMessage(''); }} /><label>Budget<input name="budget" placeholder="Approximate range" /></label></div>
          <label>Project details<textarea name="details" rows="5" required placeholder="Goals, audience, existing systems and timeline..." /></label>
          <button className="button" disabled={busy}>{busy ? 'Sending…' : 'Request a quote'}<span>→</span></button>
          <p className="form-status" role="status">{message}</p>
          <p className="form-privacy-note"><span>◆</span> Your project details are only used to respond to this inquiry.</p>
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
