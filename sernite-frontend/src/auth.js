import { API } from './apiBase.js';

export const session = () => ({ token: localStorage.getItem('token'), role: localStorage.getItem('role') });
export const logout = () => { localStorage.removeItem('token'); localStorage.removeItem('role'); };
export const save = ({ token, user }) => { localStorage.setItem('token', token); localStorage.setItem('role', user.role); };

export async function api(path, method = 'GET', body) {
  const { token } = session();
  const res = await fetch(`${API}/${path}`, {
    method,
    headers: {
      ...(body && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  const isAuthRequest = /^auth\/(login|admin\/login|register|password-reset)/.test(path);
  if (res.status === 401 && token && !isAuthRequest) { logout(); window.location.assign('/login'); }
  if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
  return data;
}

export function notificationMessage(notifications) {
  if (!notifications) return '';
  if (notifications.submitter === 'sent') return ' Confirmation email sent.';
  if (notifications.submitter === 'not_configured') return ' Email notifications are not configured yet.';
  if (notifications.submitter === 'failed') return ' Email could not be sent; the team can still see your submission.';
  return '';
}

export function safeNextPath(candidate) {
  if (typeof candidate !== 'string' || !candidate.startsWith('/') || candidate.startsWith('//')) return null;
  try {
    const url = new URL(candidate, window.location.origin);
    return url.origin === window.location.origin ? `${url.pathname}${url.search}${url.hash}` : null;
  } catch {
    return null;
  }
}
