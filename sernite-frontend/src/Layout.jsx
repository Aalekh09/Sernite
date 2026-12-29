import { useEffect, useState } from 'react';
import { session, logout } from './auth.js';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { services } from './data.js';

const links = [['/', 'Home'], ['/services', 'Services'], ['/portfolio', 'Work'], ['/about', 'Company'], ['/contact', 'Contact']];
const explore = [['/industries', 'Industries'], ['/portfolio', 'Portfolio'], ['/projects', 'Projects'], ['/case-studies', 'Case studies']];
const company = [['/about', 'About Sernite'], ['/team', 'Our team'], ['/careers', 'Careers'], ['/contact', 'Contact']];
const resources = [['/search', 'Search the site'], ['/blog', 'Articles'], ['/testimonials', 'Testimonials'], ['/faq', 'FAQs'], ['/quote', 'Request a quote']];
const COOKIE_CONSENT_KEY = 'sernite-cookie-consent';

export default function Layout() {
  const [open, setOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [showCookieConsent, setShowCookieConsent] = useState(
    () => !['accepted', 'rejected'].includes(localStorage.getItem(COOKIE_CONSENT_KEY)),
  );
  const { pathname, search, hash } = useLocation();
  function chooseCookieConsent(choice) {
    localStorage.setItem(COOKIE_CONSENT_KEY, choice);
    setShowCookieConsent(false);
  }
  useEffect(() => {
    setOpen(false);
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    window.requestAnimationFrame(() => {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      } else window.scrollTo(0, 0);
    });
  }, [pathname, search, hash]);
  useEffect(() => {
    const updateVisibility = () => setShowBackToTop(window.scrollY > 420);
    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    return () => window.removeEventListener('scroll', updateVisibility);
  }, []);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return undefined;
    const main = document.querySelector('main.page-transition');
    if (!main) return undefined;
    const selector = [
      ':scope > section',
      ':scope > article',
      '.content-section > *',
      '.records-section > *',
      '.blog-grid > article',
      '.project-grid > article',
      '.testimonial-grid > article',
      '.careers-list > article',
      '.faq-list > details',
    ].join(',');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });
    const observeTargets = (root) => {
      if (!(root instanceof Element)) return;
      const targets = [
        ...(root.matches(selector) ? [root] : []),
        ...root.querySelectorAll(selector),
      ];
      targets.forEach((target) => {
        if (target.classList.contains('scroll-reveal')) return;
        target.classList.add('scroll-reveal');
        observer.observe(target);
      });
    };
    observeTargets(main);
    const mutations = new MutationObserver((records) => {
      records.forEach((record) => record.addedNodes.forEach(observeTargets));
    });
    mutations.observe(main, { childList: true, subtree: true });
    return () => { observer.disconnect(); mutations.disconnect(); };
  }, [pathname, search]);
  return (
    <>
      <header className="site-header">
        <div className="nav-shell">
          <Link to="/" className="brand" aria-label="Sernite home"><span className="brand-mark">S</span><span>Sernite</span></Link>
          <button className="menu" aria-expanded={open} aria-label="Toggle navigation" onClick={() => setOpen(!open)}><span /><span /><span /></button>
          <nav className={open ? 'open' : ''}>
            <div className="nav-links">{links.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'}>{label}</NavLink>)}</div>
            <div className="nav-actions">{session().token ? <><NavLink className="nav-dashboard" to={session().role === "admin" ? "/admin" : "/dashboard"}>Dashboard</NavLink><NavLink className="site-search-link" to="/search" aria-label="Search services, industries, articles, and case studies">Search</NavLink><button className="text-button" onClick={() => { logout(); window.location.assign("/"); }}>Log out</button></> : <><NavLink className="site-search-link" to="/search" aria-label="Search services, industries, articles, and case studies">Search</NavLink><NavLink className="login-link" to="/login">Sign in</NavLink><NavLink className="nav-cta" to="/quote">Get a quote</NavLink></>}</div>
          </nav>
        </div>
      </header>
      <main className="page-transition" key={`${pathname}${search}`}><Outlet /></main>
      <footer className="site-footer">
        <div className="footer-grid">
          <div className="footer-brand"><Link to="/" className="brand brand-light"><span className="brand-mark">S</span><span>Sernite</span></Link><p>Strategy, design and engineering for digital products built around real business needs.</p><Link className="footer-brand-cta" to="/quote">Start a project <span>→</span></Link></div>
          <div><h3>Explore</h3>{explore.map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}</div>
          <div className="footer-service-links"><h3>Services</h3>{services.map((service) => <Link key={service.slug} to={`/services/${service.slug}`}>{service.name}</Link>)}</div>
          <div><h3>Company</h3>{company.map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}</div>
          <div><h3>Resources</h3>{resources.map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}</div>
          <div className="footer-contact"><h3>Talk to our team</h3><p>Have a question or a project in mind?</p><Link className="footer-email" to="/contact">hello@sernite.com <span>↗</span></Link><div className="social-links" aria-label="Sernite social links"><a href="https://www.linkedin.com/search/results/companies/?keywords=Sernite" target="_blank" rel="noreferrer">LinkedIn <span>↗</span></a><a href="https://github.com/search?q=sernite&type=orgs" target="_blank" rel="noreferrer">GitHub <span>↗</span></a></div></div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} Sernite Technology Services</span><div>{session().token ? <><Link to={session().role === 'admin' ? '/admin' : '/dashboard'}>Dashboard</Link>{session().role === 'admin' && <Link to="/admin/inquiries">Manage inquiries</Link>}</> : <><Link to="/register">Create account</Link><Link to="/login">Sign in</Link></>}<span>Built for the future.</span></div></div>
      </footer>
      {showBackToTop && <button className="back-to-top" type="button" aria-label="Back to top" title="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 16V4M5.5 8.5 10 4l4.5 4.5" /></svg></button>}
      {showCookieConsent && <aside className="cookie-consent-banner" role="region" aria-labelledby="cookie-consent-title">
        <div className="cookie-consent-inner">
          <div className="cookie-consent-copy">
            <p className="cookie-consent-eyebrow">Your privacy matters</p>
            <h2 id="cookie-consent-title">Choose your cookie preference</h2>
            <p>Essential storage supports core site features. Choose whether to allow optional cookies. Your choice is saved on this device.</p>
          </div>
          <div className="cookie-consent-actions">
            <button type="button" className="cookie-consent-reject" onClick={() => chooseCookieConsent('rejected')}>Reject optional</button>
            <button type="button" className="cookie-consent-accept" onClick={() => chooseCookieConsent('accepted')}>Accept all</button>
          </div>
        </div>
      </aside>}
    </>
  );
}
