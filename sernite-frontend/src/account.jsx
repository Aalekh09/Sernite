import { Fragment, useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api, notificationMessage, safeNextPath, save, session } from './auth.js';
import { editorialImages } from './visuals.js';
import { parseArticleContent } from './blogContent.js';
import { isIllustrativeSample } from './contentLabels.js';

export const Protected = ({ role, children }) => (session().role === role ? children : <Navigate to="/login" replace />);

function AuthForm({ register }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextPath = safeNextPath(searchParams.get('next'));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    const { asAdmin, ...body } = Object.fromEntries(new FormData(e.target));
    setBusy(true); setError('');
    try {
      const data = await api(register ? 'auth/register' : asAdmin ? 'auth/admin/login' : 'auth/login', 'POST', body);
      save(data);
      navigate(data.user.role === 'admin' ? '/admin' : nextPath || '/dashboard', { replace: true });
    } catch (err) { setError(err.message); setBusy(false); }
  }
  return (
    <section className="auth-layout">
      <aside className="auth-aside">
        <div className="auth-aside-content">
          <p className="eyebrow light-eyebrow"><span />Sernite workspace</p>
          <h1>{register ? 'A clearer place to move forward.' : 'Welcome back.'}</h1>
          <p>{register ? 'Create an account to keep your project conversations and requests together.' : 'Sign in to review your project requests and workspace updates.'}</p>
          <div className="auth-aside-points"><span><i>01</i> Project requests</span><span><i>02</i> Workspace updates</span><span><i>03</i> Team follow-ups</span></div>
        </div>
        <div className="auth-aside-footer"><span className="auth-code">SERNITE / ACCOUNT ACCESS</span><span>Strategy · Design · Engineering</span></div>
      </aside>
      <div className="auth-panel">
        <div className="auth-panel-inner">
          <div className="auth-panel-heading"><p className="section-kicker">{register ? 'Get started' : 'Client and admin access'}</p><h2>{register ? 'Create your account' : 'Sign in to Sernite'}</h2><p>{register ? 'Use your details to set up your workspace.' : 'Enter your account details to continue to your workspace.'}</p></div>
          <form className="form-panel auth-form-panel" onSubmit={submit}>
            {register && <label>Name<input name="name" autoComplete="name" required placeholder="Full name" /></label>}
            <label>Email<input name="email" type="email" autoComplete="email" required placeholder="you@company.com" /></label>
            <label>Password<input name="password" type="password" autoComplete={register ? 'new-password' : 'current-password'} minLength={register ? 8 : undefined} required placeholder={register ? 'At least 8 characters' : 'Enter your password'} /></label>
            {!register && <Link className="text-link auth-reset-link" to="/password-reset">Forgot your password?</Link>}
            {!register && <label className="checkbox-label auth-admin-toggle"><input type="checkbox" name="asAdmin" id="asAdmin" /> <span>Log in as administrator</span></label>}
            <button className="button auth-submit-button" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}<span>→</span></button>
            <p className="form-status" role="alert">{error}</p>
            <p className="auth-form-note">Your account details help us keep your Sernite workspace up to date.</p>
          </form>
          <p className="auth-switch">{register ? 'Already have an account?' : 'New to Sernite?'} <Link to={register ? `/login${authContinuation(searchParams.toString())}` : `/register${authContinuation(searchParams.toString())}`}>{register ? 'Sign in' : 'Create an account'}</Link></p>
        </div>
      </div>
    </section>
  );
}
function authContinuation(search) {
  const nextPath = safeNextPath(new URLSearchParams(search).get('next'));
  return nextPath ? `?next=${encodeURIComponent(nextPath)}` : '';
}

export const Register = () => <AuthForm key="register" register />;
export const Login = () => <AuthForm key="login" />;

export function PasswordReset() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    setBusy(true);
    setMessage('');
    setError('');
    try {
      const result = token
        ? await api(`auth/password-reset/${encodeURIComponent(token)}`, 'POST', { password: values.password })
        : await api('auth/password-reset', 'POST', { email: values.email });
      setMessage(result.message);
      if (token) window.setTimeout(() => navigate('/login', { replace: true }), 1800);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-layout password-reset-page">
      <aside className="auth-aside"><div className="auth-aside-content"><p className="eyebrow light-eyebrow"><span />Sernite workspace</p><h1>Get back to your workspace.</h1><p>We’ll help you securely regain access to your account.</p></div></aside>
      <div className="auth-panel"><div className="auth-panel-inner">
        <div className="auth-panel-heading"><p className="section-kicker">Account recovery</p><h2>{token ? 'Choose a new password' : 'Reset your password'}</h2><p>{token ? 'Use at least eight characters for your new password.' : 'Enter your account email and we’ll send a one-hour reset link if it matches an account.'}</p></div>
        <form className="form-panel auth-form-panel" onSubmit={submit}>
          {!token
            ? <label>Email<input name="email" type="email" autoComplete="email" required /></label>
            : <label>New password<input name="password" type="password" autoComplete="new-password" minLength={8} required /></label>}
          <button className="button auth-submit-button" disabled={busy}>{busy ? 'Please wait…' : token ? 'Update password' : 'Send reset link'}<span>→</span></button>
          <p className="form-status" role={error ? 'alert' : 'status'}>{error || message}</p>
        </form>
        <p className="auth-switch"><Link to="/login">Back to sign in</Link></p>
      </div></div>
    </section>
  );
}

function useApi(path) {
  const [state, setState] = useState({ loading: true });
  const load = useCallback(() => api(path).then((data) => setState({ data })).catch((e) => setState({ error: e.message })), [path]);
  useEffect(() => { setState({ loading: true }); load(); }, [load]);
  return [state, load];
}
const Note = ({ state }) => {
  const empty = Array.isArray(state.data) ? state.data.length === 0 : state.data?.items?.length === 0;
  return <p role="status">{state.loading ? 'Loading…' : state.error || (empty ? 'No records yet.' : '')}</p>;
};

function WorkspaceSidebar({ role, active }) {
  const isAdmin = role === 'admin';
  const navigationId = isAdmin ? 'admin-dashboard-navigation' : 'user-dashboard-navigation';
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const items = isAdmin
    ? [
        ['overview', 'Overview', '/admin'],
        ['inquiries', 'Inquiries', '/admin/inquiries'],
    ['meetings', 'Consultations', '/admin?section=meetings'],
        ['blogs', 'Articles', '/admin?section=blogs'],
        ['projects', 'Projects', '/admin?section=projects'],
        ['testimonials', 'Testimonials', '/admin?section=testimonials'],
        ['careers', 'Careers', '/admin?section=careers'],
        ['applications', 'Applications', '/admin?section=applications'],
      ]
    : [
        ['overview', 'Overview', '/dashboard'],
        ['requests', 'My requests', '/dashboard#requests'],
        ['applications', 'My applications', '/dashboard#career-applications'],
        ['quote', 'New project', '/quote'],
        ['meetings', 'Consultations', '/dashboard#meetings'],
        ['fit', 'Project-fit guide', '/project-fit'],
        ['contact', 'Contact team', '/contact'],
      ];
  const primaryItems = items.slice(0, isAdmin ? 3 : 3);
  const secondaryItems = items.slice(primaryItems.length);
  const renderItems = (entries) => entries.map(([key, label, to]) => <Link className={active === key ? 'active' : ''} aria-current={active === key ? 'page' : undefined} key={key} to={to} onClick={() => setMobileNavOpen(false)}><span>{label}</span><i>↗</i></Link>);
  return (
    <aside className="workspace-sidebar">
      <div>
        <div className="workspace-sidebar-heading">
          <p className="workspace-sidebar-label">{isAdmin ? 'Administration' : 'Client workspace'}</p>
          <button className="workspace-sidebar-toggle" type="button" aria-controls={navigationId} aria-expanded={mobileNavOpen} onClick={() => setMobileNavOpen((open) => !open)}>{mobileNavOpen ? 'Hide menu' : 'Show menu'}<span aria-hidden="true">{mobileNavOpen ? '−' : '+'}</span></button>
        </div>
        <nav id={navigationId} className={mobileNavOpen ? 'is-open' : 'is-collapsed'} aria-label={`${isAdmin ? 'Admin' : 'User'} dashboard navigation`}>
          <p className="workspace-nav-group">Workspace</p>
          {renderItems(primaryItems)}
          <p className="workspace-nav-group">{isAdmin ? 'Website content' : 'Quick links'}</p>
          {renderItems(secondaryItems)}
        </nav>
      </div>
      <div className="workspace-sidebar-bottom">
        <Link to="/">Visit website <span>↗</span></Link>
        <button type="button" onClick={() => { logout(); window.location.assign('/'); }}>Log out <span>↗</span></button>
      </div>
    </aside>
  );
}

export function UserDashboard() {
  const [me] = useApi('auth/me');
  const [mine] = useApi('inquiries/mine');
  const [applications] = useApi('applications/mine');
  const [meetings] = useApi('meeting-requests/mine');
  const { hash } = useLocation();
  const requests = mine.data || [];
  const careerApplications = applications.data || [];
  const consultationRequests = meetings.data || [];
  const activeRequests = requests.filter((request) => !['closed', 'rejected'].includes(request.status)).length;
  const closedRequests = requests.filter((request) => ['closed', 'rejected'].includes(request.status)).length;
  const activeNavigationItem = hash === '#requests' ? 'requests'
    : hash === '#career-applications' ? 'applications'
      : hash === '#meetings' ? 'meetings'
      : 'overview';
  return (
    <section className="dashboard-layout user-dashboard workspace-page">
      <WorkspaceSidebar role="user" active={activeNavigationItem} />
      <div className="workspace-content">
      <div className="dashboard-head user-dashboard-head">
        <div><p className="section-kicker">Sernite / Client workspace</p><h1>Your workspace.</h1><p>Keep an eye on your requests and what happens next.</p></div>
        {me.data && <div className="user-chip"><span>{me.data.name?.charAt(0)}</span><div><strong>{me.data.name}</strong><small>{me.data.email}</small></div></div>}
      </div>
      <div className="user-dashboard-grid">
        <div className="user-dashboard-main">
          <div className="user-metrics">
            <article><span>Total requests</span><strong>{mine.loading ? '—' : requests.length}</strong><small>All your project inquiries</small></article>
            <article><span>Open requests</span><strong>{mine.loading ? '—' : activeRequests}</strong><small>Awaiting the next update</small></article>
            <article><span>Closed</span><strong>{mine.loading ? '—' : closedRequests}</strong><small>Closed or declined requests</small></article>
          </div>
          <section className="requests-panel" id="requests">
            <div className="requests-panel-head"><div><p className="section-kicker">Project activity</p><h2>Your quote requests</h2></div><Link className="text-link" to="/quote">View a new project <span>→</span></Link></div>
            {(mine.loading || mine.error) && <Note state={mine} />}
            {!mine.loading && !mine.error && !requests.length && <div className="dashboard-empty"><span className="empty-icon">＋</span><h3>Your next project starts here.</h3><p>Send us a short brief and we’ll follow up to understand what you need.</p><Link className="button" to="/quote">Create your first request <span>→</span></Link></div>}
            {!!requests.length && <div className="request-list">{requests.map((q) => <article className="request-row" key={q._id}>
              <span className="request-indicator" />
              <div className="request-summary">
                <h3>{q.service}</h3><p>{q.details}</p>
                {(q.budget || q.timeline) && <small className="request-planning-meta">{[q.budget && `Budget: ${q.budget}`, q.timeline && `Timeline: ${q.timeline}`].filter(Boolean).join(' · ')}</small>}
                {q.assignedTo && <p className="client-update-label">Sernite contact: <strong>{q.assignedTo}</strong></p>}
                {q.nextStep && <div className="client-next-step"><span>Next step</span><p>{q.nextStep}</p></div>}
                {!!q.milestones?.length && <div className="client-milestones"><span>Project milestones</span><ul>{q.milestones.map((milestone, index) => <li key={`${milestone.title}-${index}`}><i className={`milestone-mark milestone-${milestone.status}`} aria-hidden="true" /><span>{milestone.title}</span><small>{milestone.dueDate || milestone.status}</small></li>)}</ul></div>}
                {!!q.sharedFiles?.length && <div className="client-shared-files"><span>Shared resources</span><ul>{q.sharedFiles.map((file, index) => <li key={`${file.url}-${index}`}><a href={file.url} target="_blank" rel="noreferrer">{file.label} <span aria-hidden="true">↗</span></a></li>)}</ul></div>}
                {!!q.statusHistory?.length && <details className="client-update-history"><summary>Update history ({q.statusHistory.length})</summary><ol>{[...q.statusHistory].reverse().map((update, index) => <li key={`${update.at || update.status}-${index}`}><span>{update.note || update.status}</span><small>{update.at ? new Date(update.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}</small></li>)}</ol></details>}
              </div>
              <div className="request-meta"><span className={`status status-${(q.status || 'new').toLowerCase().replace(/[^a-z0-9-]/g, '')}`}>{q.status || 'new'}</span><small>{q.updatedAt && q.createdAt && new Date(q.updatedAt) > new Date(q.createdAt) ? `Updated ${new Date(q.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}` : q.createdAt ? new Date(q.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Request received'}</small></div>
            </article>)}</div>}
          </section>
          <section className="requests-panel career-applications-panel" id="career-applications">
            <div className="requests-panel-head"><div><p className="section-kicker">Career activity</p><h2>Your applications</h2></div><Link className="text-link" to="/careers">Browse open roles <span>→</span></Link></div>
            {(applications.loading || applications.error) && <Note state={applications} />}
            {!applications.loading && !applications.error && !careerApplications.length && <div className="dashboard-empty"><span className="empty-icon">↗</span><h3>No career applications yet.</h3><p>Applications submitted while you’re signed in will appear here, including their latest review status.</p><Link className="button" to="/careers">Browse open roles <span>→</span></Link></div>}
            {!!careerApplications.length && <div className="request-list">{careerApplications.map((application) => {
              const status = application.status || 'new';
              const statusLabel = status === 'shortlisted' ? 'Shortlisted' : status === 'rejected' ? 'Not selected' : 'Received';
              const appliedDate = application.createdAt
                ? new Date(application.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                : 'Application received';
              return <article className="request-row career-application-row" key={application._id}>
                <span className="request-indicator" />
                <div className="request-summary"><h3>{application.career?.title || 'Career application'}</h3><p>{[application.career?.location, application.career?.type].filter(Boolean).join(' · ') || 'Application submitted'}</p></div>
                <div className="request-meta"><span className={`status status-${status}`}>{statusLabel}</span><small>{application.updatedAt && application.createdAt && new Date(application.updatedAt) > new Date(application.createdAt) ? `Updated ${new Date(application.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}` : `Applied ${appliedDate}`}</small></div>
              </article>;
            })}</div>}
          </section>
          <section className="requests-panel consultation-requests-panel" id="meetings">
            <div className="requests-panel-head"><div><p className="section-kicker">Consultations</p><h2>Your meeting requests</h2></div><Link className="text-link" to="/consultation">Request a time <span>→</span></Link></div>
            {(meetings.loading || meetings.error) && <Note state={meetings} />}
            {!meetings.loading && !meetings.error && !consultationRequests.length && <div className="dashboard-empty"><span className="empty-icon">◷</span><h3>No consultation requests yet.</h3><p>Share a preferred time and our team will confirm availability by email.</p><Link className="button" to="/consultation">Request a consultation <span>→</span></Link></div>}
            {!!consultationRequests.length && <div className="request-list">{consultationRequests.map((meeting) => <article className="request-row meeting-request-row" key={meeting._id}><span className="request-indicator" /><div className="request-summary"><h3>{new Date(`${meeting.preferredDate}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })} · {meeting.preferredTime}</h3><p>{meeting.timezone}</p>{meeting.topics && <p>{meeting.topics}</p>}<small>Preferred time only; confirmed after Sernite replies.</small></div><div className="request-meta"><span className={`status status-${meeting.status || 'requested'}`}>{meeting.status || 'requested'}</span><small>{meeting.createdAt ? `Requested ${new Date(meeting.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}` : 'Request received'}</small></div></article>)}</div>}
          </section>
        </div>
        <aside className="dashboard-support-card"><span className="support-symbol">S.</span><p className="section-kicker light">Need a hand?</p><h2>Good work starts with a good conversation.</h2><p>Have a question or a new idea? Our team is one message away.</p><Link to="/consultation">Request a conversation <span>→</span></Link><Link to="/contact">Send a message <span>→</span></Link></aside>
      </div>
      </div>
    </section>
  );
}

// [name, label, type]
const types = {
  blogs: [['title', 'Title'], ['category', 'Category'], ['excerpt', 'Excerpt'], ['content', 'Content (use ## headings, ### subheadings, and - bullets)', 'textarea'], ['image', 'Image URL'], ['author', 'Author'], ['published', 'Published', 'checkbox'], ['isDemo', 'Illustrative demo content', 'checkbox']],
  projects: [['title', 'Title'], ['category', 'Category'], ['description', 'Description', 'textarea'], ['challenge', 'Case study: challenge', 'textarea'], ['role', 'Case study: Sernite role', 'textarea'], ['approach', 'Case study: approach', 'textarea'], ['outcome', 'Case study: verified outcome (publish only when verified)', 'textarea'], ['technologies', 'Technologies (comma separated)'], ['image', 'Image URL'], ['link', 'Project URL'], ['featured', 'Featured', 'checkbox'], ['published', 'Published', 'checkbox'], ['isDemo', 'Illustrative demo content', 'checkbox']],
  testimonials: [['name', 'Name'], ['company', 'Company'], ['message', 'Message', 'textarea'], ['rating', 'Rating (1-5)', 'number'], ['published', 'Published', 'checkbox'], ['isDemo', 'Illustrative demo content', 'checkbox']],
  careers: [['title', 'Job title'], ['location', 'Location'], ['type', 'Job type'], ['description', 'Description', 'textarea'], ['open', 'Open', 'checkbox'], ['isDemo', 'Illustrative demo content', 'checkbox']],
};

const ADMIN_PAGE_SIZE = 10;

function AdminPagination({ page, onPageChange, totalItems, label }) {
  if (!totalItems) return null;
  const pageCount = Math.ceil(totalItems / ADMIN_PAGE_SIZE);
  const firstPage = Math.max(1, Math.min(page - 1, pageCount - 2));
  const lastPage = Math.min(pageCount, firstPage + 2);
  const firstItem = (page - 1) * ADMIN_PAGE_SIZE + 1;
  const lastItem = Math.min(page * ADMIN_PAGE_SIZE, totalItems);
  return (
    <nav className="admin-pagination" aria-label={`${label} pagination`}>
      <p>Showing <strong>{firstItem}–{lastItem}</strong> of <strong>{totalItems}</strong> {label}</p>
      <div>
        <button type="button" className="admin-page-arrow" aria-label="Previous page" disabled={page === 1} onClick={() => onPageChange(page - 1)}>← <span>Previous</span></button>
        {Array.from({ length: lastPage - firstPage + 1 }, (_, index) => firstPage + index).map((pageNumber) => <button type="button" key={pageNumber} className={`admin-page-number${pageNumber === page ? ' is-current' : ''}`} aria-label={`Page ${pageNumber}`} aria-current={pageNumber === page ? 'page' : undefined} onClick={() => onPageChange(pageNumber)}>{pageNumber}</button>)}
        <button type="button" className="admin-page-arrow" aria-label="Next page" disabled={page === pageCount} onClick={() => onPageChange(page + 1)}><span>Next</span> →</button>
      </div>
    </nav>
  );
}

function Manager({ path }) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const query = new URLSearchParams({ page: String(page), limit: String(ADMIN_PAGE_SIZE) });
  if (search.trim()) query.set('q', search.trim());
  if (statusFilter) query.set('status', statusFilter);
  const [list, load] = useApi(`${path}?${query}`);
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState('');
  const fields = types[path];
  const records = list.data?.items || [];
  const totalRecords = list.data?.total || 0;
  const currentPage = list.data?.page || page;
  useEffect(() => {
    const lastPage = Math.ceil(totalRecords / ADMIN_PAGE_SIZE);
    if (!list.loading && lastPage > 0 && page > lastPage) setPage(lastPage);
  }, [list.loading, page, totalRecords]);
  const statuses = path === 'blogs' ? [['published', 'Published'], ['draft', 'Draft']]
    : path === 'projects' ? [['featured', 'Featured'], ['standard', 'Standard'], ['draft', 'Draft']]
      : path === 'careers' ? [['open', 'Open'], ['closed', 'Closed']]
        : [];
  async function run(action, done) {
    try { await action(); setMessage(done); setEditing(null); load(); return true; }
    catch (e) { setMessage(e.message); return false; }
  }
  async function submit(e) {
    e.preventDefault();
    const form = e.target;
    const data = new FormData(form);
    const body = Object.fromEntries(fields.map(([n, , t]) => [n, t === 'checkbox' ? data.has(n) : data.get(n)]));
    if (path === 'projects') body.technologies = body.technologies.split(',').map((x) => x.trim()).filter(Boolean);
    if (await run(() => api(editing ? `${path}/${editing._id}` : path, editing ? 'PUT' : 'POST', body), 'Saved.')) form.reset();
  }
  return (
    <section className="manager-panel">
      <div className="manager-heading"><div><p className="section-kicker">Content studio</p><h2>{path === 'blogs' ? 'Articles' : path === 'projects' ? 'Portfolio projects' : path === 'testimonials' ? 'Client stories' : 'Open roles'}</h2></div><span>{list.loading ? '—' : totalRecords} records</span></div>
      <form className="admin-editor" key={editing?._id || 'new'} onSubmit={submit}>
        <div className="editor-heading"><h3>{editing ? 'Edit entry' : 'Create a new entry'}</h3><p>{editing ? 'Update the details below and save your changes.' : 'Add a new item to your Sernite website.'}</p></div>
        {fields.map(([n, label, t = 'text']) => (
          <label className={t === 'textarea' ? 'editor-field-wide' : t === 'checkbox' ? 'editor-checkbox' : ''} key={n}>{label}{t === 'textarea'
            ? <textarea name={n} rows="4" required={['content', 'description', 'message'].includes(n)} defaultValue={editing?.[n]} />
            : <input name={n} type={t} min="1" max={t === 'number' ? 5 : undefined} required={n === 'title' || n === 'name' || n === 'category' || n === 'location'} defaultValue={editing?.[n]} defaultChecked={editing ? (editing[n] ?? (n === 'published' && (path === 'projects' || path === 'testimonials') || n === 'open' && path === 'careers')) : n === 'open' || n === 'published'} />}</label>
        ))}
        <div className="editor-actions"><button className="button">Save entry <span>→</span></button>{editing && <button className="tab" type="button" onClick={() => setEditing(null)}>Cancel</button>}</div>
      </form>
      <p className="admin-feedback" role="status">{message}</p>
      <Note state={list} />
      <div className="admin-list-filters">
        <label>Search records<input type="search" value={search} placeholder="Search title, description, or category" onChange={(event) => { setSearch(event.target.value); setPage(1); }} /></label>
        {statuses.length > 0 && <label>Filter by status<select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }}><option value="">All statuses</option>{statuses.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>}
      </div>
      {!!records.length && <>
        <div className="admin-table-wrap" role="region" aria-label={`${path} records`} tabIndex={0}>
          <table className="admin-record-table">
            <thead><tr><th scope="col">Record</th><th scope="col">Category / context</th><th scope="col">Status</th><th scope="col">Actions</th></tr></thead>
            <tbody>{records.map((item) => {
              const recordStatus = path === 'blogs' ? (item.published ? 'Published' : 'Draft')
                : path === 'projects' ? (item.published === false ? 'Draft' : item.featured ? 'Featured' : 'Standard')
                  : path === 'testimonials' ? `${item.published === false ? 'Draft' : 'Published'}${item.rating ? ` · ${item.rating}/5` : ''}`
                    : (item.open ? 'Open' : 'Closed');
              const statusActive = path === 'blogs' ? item.published : path === 'projects' || path === 'testimonials' ? item.published !== false : path === 'careers' ? item.open : false;
              const context = path === 'testimonials' ? item.company : path === 'careers' ? [item.location, item.type].filter(Boolean).join(' · ') : item.category;
              const summary = path === 'blogs' ? item.excerpt : path === 'projects' ? item.description : path === 'testimonials' ? item.message : item.description;
              const publishField = path === 'careers' ? 'open' : 'published';
              const isPublishable = ['blogs', 'projects', 'testimonials', 'careers'].includes(path);
              const isPublished = path === 'careers' ? Boolean(item.open) : item.published !== false;
              return <tr key={item._id}>
                <td data-label="Record"><div className="admin-table-record"><strong>{item.title || item.name}{isIllustrativeSample(item) && <span className="sample-content-label">Demo</span>}</strong><small>{summary || (path === 'projects' ? item.technologies?.join(' · ') : '') || '—'}</small></div></td>
                <td data-label="Category / context">{context || '—'}</td>
                <td data-label="Status"><span className={`admin-table-badge${statusActive ? ' is-active' : ''}`}>{recordStatus}</span></td>
                <td data-label="Actions"><div className="admin-table-actions">
                  <Link className="admin-table-action" to={`/admin/content/${path}/${item._id}`}>Preview</Link>
                  <button type="button" className="admin-table-action" onClick={() => setEditing(item)}>Edit</button>
                  {isPublishable && <button type="button" className="admin-table-action" onClick={() => run(() => api(`${path}/${item._id}`, 'PUT', { ...item, [publishField]: !isPublished }), `${isPublished ? 'Unpublished' : 'Published'}.`)}>{isPublished ? 'Unpublish' : 'Publish'}</button>}
                  <button type="button" className="admin-table-action is-danger" onClick={() => window.confirm('Delete this record?') && run(() => api(`${path}/${item._id}`, 'DELETE'), 'Deleted.')}>Delete</button>
                </div></td>
              </tr>;
            })}</tbody>
          </table>
        </div>
        <AdminPagination page={currentPage} onPageChange={setPage} totalItems={totalRecords} label="records" />
      </>}
    </section>
  );
}

export function ContentPreview() {
  const { type, id } = useParams();
  const validType = ['blogs', 'projects', 'testimonials', 'careers'].includes(type);
  const [state] = useApi(`${validType ? type : 'blogs'}/${id || 'missing'}`);
  const item = state.data;
  const heading = { blogs: 'Article', projects: 'Project', testimonials: 'Testimonial', careers: 'Career listing' }[type] || 'Saved content';
  const image = item?.image || editorialImages[0];
  const isPublished = type === 'careers' ? Boolean(item?.open) : type === 'blogs' ? Boolean(item?.published) : item?.published !== false;
  const publishLabel = type === 'careers' ? isPublished ? 'Open role' : 'Closed role' : isPublished ? 'Published' : 'Draft';
  return (
    <section className="dashboard-layout workspace-page content-preview-page">
      <WorkspaceSidebar role="admin" active={validType ? type : 'overview'} />
      <div className="workspace-content">
        <Link className="preview-back-link" to={`/admin?section=${validType ? type : 'overview'}`}>← Back to {heading.toLowerCase()} management</Link>
        {state.loading && <p role="status">Loading saved content…</p>}
        {state.error && <p role="alert">Couldn’t load this record. It may have been removed.</p>}
        {item && <article className="content-preview-card">
          <div className="content-preview-image"><img src={image} alt={item.title ? `${item.title} cover` : `${heading} cover`} /><span>{heading} / preview</span></div>
          <div className="content-preview-body">
            <p className="section-kicker">{item.category || item.location || item.type || heading}</p>
            <h1>{item.title || item.name}</h1>
            <p className="content-preview-meta">{[item.author, item.company, item.location, item.type, item.createdAt && new Date(item.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })].filter(Boolean).join(' · ')}</p>
            {item.excerpt && <p className="content-preview-excerpt">{item.excerpt}</p>}
            {item.description && <p className="content-preview-excerpt">{item.description}</p>}
            {item.challenge && <section><h2>Challenge</h2><p>{item.challenge}</p></section>}
            {item.role && <section><h2>Sernite’s role</h2><p>{item.role}</p></section>}
            {item.approach && <section><h2>Approach</h2><p>{item.approach}</p></section>}
            {item.outcome && <section><h2>{isIllustrativeSample(item) ? 'Illustrative outcome target' : 'Verified outcome'}</h2><p>{item.outcome}</p></section>}
            {item.message && <blockquote>{item.message}</blockquote>}
            {item.content && <div className="content-preview-text">{parseArticleContent(item.content).map((block, index) => block.type === 'heading' ? <h2 key={index}>{block.text}</h2> : block.type === 'subheading' ? <h3 key={index}>{block.text}</h3> : block.type === 'list' ? <ul key={index}>{block.items.map((entry) => <li key={entry}>{entry}</li>)}</ul> : <p key={index}>{block.text}</p>)}</div>}
            {item.technologies?.length > 0 && <p className="content-preview-meta">Technologies: {item.technologies.join(' · ')}</p>}
            {item.rating && <p className="content-preview-meta">Rating: {item.rating}/5</p>}
            {isIllustrativeSample(item) && <span className="sample-content-label">Illustrative sample · not real client or job content</span>}
            {item.link && /^https?:\/\//i.test(item.link) && <a className="text-link" href={item.link} target="_blank" rel="noreferrer">Open project link ↗</a>}
            <span className={`content-publish-state ${isPublished ? 'is-active' : ''}`}>{publishLabel}{type === 'projects' && item.featured ? ' · featured' : ''}</span>
          </div>
        </article>}
      </div>
    </section>
  );
}

function InquiryWorkspaceEditor({ item, busy, onSave }) {
  const [assignedTo, setAssignedTo] = useState(item.assignedTo || '');
  const [nextStep, setNextStep] = useState(item.nextStep || '');
  const [milestonesText, setMilestonesText] = useState((item.milestones || []).map((entry) => [entry.title, entry.status, entry.dueDate].filter(Boolean).join(' | ')).join('\n'));
  const [sharedFilesText, setSharedFilesText] = useState((item.sharedFiles || []).map((entry) => `${entry.label} | ${entry.url}`).join('\n'));
  const [updateNote, setUpdateNote] = useState('');
  const [validationError, setValidationError] = useState('');

  function submit(event) {
    event.preventDefault();
    const milestones = milestonesText.split('\n').map((line) => line.split('|').map((value) => value.trim())).filter(([title]) => title);
    const sharedFiles = sharedFilesText.split('\n').map((line) => line.split('|').map((value) => value.trim())).filter(([label]) => label);
    if (milestones.length > 20 || sharedFiles.length > 20) {
      setValidationError('Keep each list to 20 items or fewer.');
      return;
    }
    if (milestones.some(([, status]) => status && !['upcoming', 'in-progress', 'complete'].includes(status))) {
      setValidationError('Milestone status must be upcoming, in-progress, or complete.');
      return;
    }
    if (sharedFiles.some(([, url]) => {
      try { return new URL(url).protocol !== 'https:'; } catch { return true; }
    })) {
      setValidationError('Shared resource links must be valid HTTPS URLs.');
      return;
    }
    setValidationError('');
    onSave(item, {
      assignedTo,
      nextStep,
      milestones: milestones.map(([title, status, dueDate]) => ({ title, status: status || 'upcoming', dueDate })),
      sharedFiles: sharedFiles.map(([label, url]) => ({ label, url })),
      updateNote,
    });
  }

  return <form className="inquiry-workspace-editor" onSubmit={submit}>
    <div><p className="section-kicker">Client workspace</p><h3>Project plan and shared updates</h3></div>
    <div className="form-grid"><label>Assigned contact<input value={assignedTo} maxLength={160} onChange={(event) => setAssignedTo(event.target.value)} placeholder="Team member name or email" /></label><label>Next step<input value={nextStep} maxLength={500} onChange={(event) => setNextStep(event.target.value)} placeholder="What happens next?" /></label></div>
    <label>Milestones<textarea rows="4" value={milestonesText} onChange={(event) => setMilestonesText(event.target.value)} placeholder={'Discovery | in-progress | YYYY-MM-DD\nPrototype | upcoming | YYYY-MM-DD'} /></label>
    <small>One per line: title | upcoming, in-progress, or complete | optional date.</small>
    <label>Shared resources<textarea rows="3" value={sharedFilesText} onChange={(event) => setSharedFilesText(event.target.value)} placeholder={'Project brief | https://example.com/brief'} /></label>
    <small>One per line: label | HTTPS link. Use a storage location authorized for this client.</small>
    <label>Update note for the client<input value={updateNote} maxLength={500} onChange={(event) => setUpdateNote(event.target.value)} placeholder="A short note to include in their update history" /></label>
    <p className="admin-feedback" role={validationError ? 'alert' : 'status'}>{validationError}</p>
    <button className="button" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save workspace update'} <span>→</span></button>
  </form>;
}

// Inquiries, contacts and applications share view, status and delete
function Submissions({ path, statuses }) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const query = new URLSearchParams({ page: String(page), limit: String(ADMIN_PAGE_SIZE) });
  if (search.trim()) query.set('q', search.trim());
  if (statusFilter) query.set('status', statusFilter);
  const [list, load] = useApi(`${path}?${query}`);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [statusUpdates, setStatusUpdates] = useState({});
  const [workspaceBusy, setWorkspaceBusy] = useState(false);
  const records = list.data?.items || [];
  const totalRecords = list.data?.total || 0;
  const currentPage = list.data?.page || page;
  useEffect(() => {
    const lastPage = Math.ceil(totalRecords / ADMIN_PAGE_SIZE);
    if (!list.loading && lastPage > 0 && page > lastPage) setPage(lastPage);
  }, [list.loading, page, totalRecords]);
  const run = (action) => action().then(load).catch((e) => setError(e.message));
  async function updateStatus(item, nextStatus) {
    const previousStatus = item.status;
    setStatusUpdates((current) => ({ ...current, [item._id]: nextStatus }));
    setError('');
    setMessage('');
    try {
      const result = await api(`${path}/${item._id}`, 'PATCH', { status: nextStatus });
      const mailStatus = result.notifications?.submitter;
      setMessage(mailStatus === 'sent' ? 'Status updated and the submitter notified by email.'
        : mailStatus === 'not_configured' ? 'Status updated. Email notifications are not configured.'
          : mailStatus === 'failed' ? 'Status updated, but the notification email failed to send.'
            : 'Status updated.');
      await load();
    } catch (requestError) {
      setStatusUpdates((current) => ({ ...current, [item._id]: previousStatus }));
      setError(requestError.message);
    }
  }
  async function saveWorkspace(item, update) {
    setWorkspaceBusy(true);
    setError('');
    setMessage('');
    try {
      const result = await api(`${path}/${item._id}`, 'PATCH', update);
      const mailStatus = result.notifications?.submitter;
      setMessage(mailStatus === 'sent' ? 'Workspace updated and the client notified by email.'
        : mailStatus === 'not_configured' ? 'Workspace updated. Email notifications are not configured.'
          : mailStatus === 'failed' ? 'Workspace updated, but the notification email failed to send.'
            : 'Workspace updated.');
      await load();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setWorkspaceBusy(false);
    }
  }
  return (
    <section className="admin-records">
      <p className="admin-feedback" role="alert">{error}</p>
      <p className="admin-feedback is-success" role="status">{message}</p>
      <Note state={list} />
      <div className="admin-list-filters">
        <label>Search submissions<input type="search" value={search} placeholder="Search name, email, request, or details" onChange={(event) => { setSearch(event.target.value); setPage(1); }} /></label>
        <label>Filter by status<select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }}><option value="">All statuses</option>{statuses.map((status) => <option key={status} value={status}>{status}</option>)}</select></label>
      </div>
      {!!records.length && <>
        <div className="admin-table-wrap" role="region" aria-label={`${path} submissions`} tabIndex={0}>
          <table className="admin-record-table submission-record-table">
            <thead><tr><th scope="col">Contact</th><th scope="col">Request</th><th scope="col">Received</th><th scope="col">Status</th><th scope="col">Actions</th></tr></thead>
            <tbody>{records.map((item) => {
              const isExpanded = expandedId === item._id;
              const received = item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
              const requestType = item.service || item.subject || (path === 'applications' ? item.career?.title || 'Job application' : path === 'meeting-requests' ? 'Consultation request' : 'Contact message');
              const requestContext = path === 'applications'
                ? [item.career?.location, item.career?.type].filter(Boolean).join(' · ') || 'Career application'
                : path === 'meeting-requests'
                  ? [item.preferredDate, item.preferredTime, item.timezone].filter(Boolean).join(' · ')
                : item.company || item.budget || 'Project inquiry';
              return <Fragment key={item._id}>
                <tr>
                  <td data-label="Contact"><div className="admin-table-record"><strong>{item.name || 'Unnamed contact'}{isIllustrativeSample(item) && <span className="sample-content-label">Demo</span>}</strong><small>{item.email ? <a href={`mailto:${item.email}`}>{item.email}</a> : 'No email'}{item.phone && <> · {item.phone}</>}</small></div></td>
                  <td data-label="Request"><div className="admin-table-record"><strong>{requestType}</strong><small>{requestContext}</small></div></td>
                  <td className="admin-table-date" data-label="Received">{received}</td>
                  <td data-label="Status"><select className={`admin-status-select status status-${(statusUpdates[item._id] || item.status || 'new').toLowerCase().replace(/[^a-z0-9-]/g, '')}`} aria-label={`Set status for ${item.name || 'submission'}`} value={statusUpdates[item._id] || item.status || 'new'} onChange={(e) => updateStatus(item, e.target.value)}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></td>
                  <td data-label="Actions"><div className="admin-table-actions">
                    <button type="button" className="admin-table-action" aria-expanded={isExpanded} onClick={() => setExpandedId(isExpanded ? null : item._id)}>{isExpanded ? 'Hide' : 'Details'}</button>
                    <button type="button" className="admin-table-action is-danger" onClick={() => window.confirm('Delete this record?') && run(() => api(`${path}/${item._id}`, 'DELETE'))}>Delete</button>
                  </div></td>
                </tr>
                {isExpanded && <tr className="admin-details-row"><td colSpan="5"><div className="admin-details-panel">
                  <div className="admin-details-meta">{[[ 'Job role', item.career?.title ], [ 'Job location', item.career?.location ], [ 'Job type', item.career?.type ], [ 'Company', item.company ], [ 'Service', item.service ], [ 'Budget', item.budget ], [ 'Timeline', item.timeline ], [ 'Assigned contact', item.assignedTo ], [ 'Preferred date', item.preferredDate ], [ 'Preferred time', item.preferredTime ], [ 'Timezone', item.timezone ], [ 'Topics', item.topics ], [ 'Subject', item.subject ]].filter(([, value]) => value).map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>
                  <div className="admin-details-message"><span>{path === 'applications' ? 'Cover letter' : path === 'contacts' ? 'Message' : path === 'meeting-requests' ? 'Consultation context' : 'Project details'}</span><p>{item.details || item.message || item.coverLetter || item.topics || 'No additional details provided.'}</p></div>
                  {/^https?:\/\//i.test(item.resumeUrl) && <a className="admin-resume-link" href={item.resumeUrl} target="_blank" rel="noreferrer">View resume ↗</a>}
                  {path === 'inquiries' && <InquiryWorkspaceEditor key={`${item._id}-${item.updatedAt || ''}`} item={item} busy={workspaceBusy} onSave={saveWorkspace} />}
                  {!!item.statusHistory?.length && <div className="admin-client-history"><span>Client-visible update history</span><ol>{[...item.statusHistory].reverse().map((update, index) => <li key={`${update.at || update.status}-${index}`}><strong>{update.status}</strong><span>{update.note}</span><small>{update.at ? new Date(update.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}</small></li>)}</ol></div>}
                </div></td></tr>}
              </Fragment>;
            })}</tbody>
          </table>
        </div>
        <AdminPagination page={currentPage} onPageChange={(nextPage) => { setPage(nextPage); setExpandedId(null); }} totalItems={totalRecords} label="submissions" />
      </>}
    </section>
  );
}

export function AdminDashboard() {
  const [stats, reload] = useApi('admin/stats');
  const [searchParams] = useSearchParams();
  const { pathname } = useLocation();
  const requestedSection = searchParams.get('section');
  const section = pathname === '/admin/inquiries' ? 'inquiries' : ['overview', 'inquiries', 'meetings', 'blogs', 'projects', 'testimonials', 'careers', 'applications'].includes(requestedSection) ? requestedSection : 'overview';
  const statLabels = {
    User: ['Registered users', 'USER ACCOUNTS', 'U'],
    Contact: ['Contact messages', 'INBOUND CONTACT', 'C'],
    Inquiry: ['Quote requests', 'PROJECT INQUIRIES', 'Q'],
    MeetingRequest: ['Consultation requests', 'MEETING REQUESTS', 'M'],
    Blog: ['Published articles', 'CONTENT LIBRARY', 'A'],
    Project: ['Published projects', 'PUBLISHED WORK', 'P'],
    Testimonial: ['Published testimonials', 'SOCIAL PROOF', 'T'],
    Application: ['Job applications', 'CAREER PIPELINE', 'J'],
  };
  const sectionTitle = section === 'overview' ? 'Operations dashboard.' : section === 'inquiries' ? 'Inquiries.' : section === 'meetings' ? 'Consultations.' : section === 'applications' ? 'Applications.' : `${section === 'blogs' ? 'Articles' : section.charAt(0).toUpperCase() + section.slice(1)}.`;
  return (
    <section className="dashboard-layout admin-layout workspace-page">
      <WorkspaceSidebar role="admin" active={section} />
      <div className="workspace-content">
        <div className="dashboard-head admin-dashboard-head"><div><p className="section-kicker">Sernite / Operations</p><h1>{sectionTitle}</h1><p>Manage the content and conversations that keep the business moving.</p></div><div className="admin-head-actions"><span><i /> Secure admin session</span></div></div>
        {section === 'overview' && <>
          <div className="admin-overview-heading"><div><p className="section-kicker">At a glance</p><h2>Workspace overview</h2></div><button type="button" className="refresh-button" onClick={reload}>Refresh data <span>↻</span></button></div>
          <Note state={stats} />
          <div className="stats-grid">{Object.entries(statLabels).map(([key, [label, tag, mark]]) => <article key={key}><span>{tag}</span><i className="stat-icon" aria-hidden="true">{mark}</i><h3>{stats.loading ? '—' : stats.data?.[key] ?? '—'}</h3><p>{label}</p></article>)}</div>
          <div className="admin-shortcuts"><Link to="/admin/inquiries"><span className="shortcut-mark">01</span><span><strong>Review incoming requests</strong><small>Move contacts and project inquiries through the pipeline.</small></span><i>↗</i></Link><Link to="/admin?section=meetings"><span className="shortcut-mark">02</span><span><strong>Review consultation requests</strong><small>Confirm a preferred time or follow up to reschedule.</small></span><i>↗</i></Link><Link to="/admin?section=blogs"><span className="shortcut-mark">03</span><span><strong>Manage website content</strong><small>Preview, edit and publish articles, projects and roles.</small></span><i>↗</i></Link></div>
          <p className="static-content-note">About, team, industries, FAQ, and case-study copy is maintained in the frontend source and requires a site deployment.</p>
        </>}
        {['blogs', 'projects', 'testimonials', 'careers'].includes(section) && <Manager key={section} path={section} />}
        {section === 'applications' && <Submissions path={section} statuses={['new', 'shortlisted', 'rejected']} />}
        {section === 'meetings' && <Submissions path="meeting-requests" statuses={['requested', 'confirmed', 'reschedule', 'cancelled']} />}
        {section === 'inquiries' && <InquiryWorkspace />}
      </div>
    </section>
  );
}

function InquiryWorkspace() {
  const [tab, setTab] = useState('contacts');
  const [stats] = useApi('admin/stats');
  const statuses = tab === 'contacts' ? ['new', 'in-progress', 'closed'] : ['new', 'in-progress', 'quoted', 'closed'];
  const stageCounts = stats.data?.Inbox?.[tab] || {};
  return <section className="admin-tabs-shell inquiry-management">
    <div className="admin-studio-heading"><div><p className="section-kicker">Incoming conversations</p><h2>Contact and quote requests</h2></div></div>
    <div className="inquiry-switcher" aria-label="Choose request type">{['contacts', 'inquiries'].map((type) => <button key={type} type="button" className={tab === type ? 'selected' : ''} aria-pressed={tab === type} onClick={() => setTab(type)}>{type === 'contacts' ? 'Contact messages' : 'Quote requests'}</button>)}</div>
    <div className="inquiry-pipeline" aria-label={`${tab === 'contacts' ? 'Contact' : 'Quote'} pipeline stages`}>
      {statuses.map((status) => <article key={status}><span>{status.replace('-', ' ')}</span><strong>{stats.loading ? '—' : stageCounts[status] ?? 0}</strong></article>)}
    </div>
    <Submissions key={tab} path={tab} statuses={statuses} />
  </section>;
}

export const ManageInquiries = InquiryWorkspace;
