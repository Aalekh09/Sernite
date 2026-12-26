import { API } from './apiBase.js';

export const session = () => ({ token: localStorage.getItem('token'), role: localStorage.getItem('role') });
export const logout = () => { localStorage.removeItem('token'); localStorage.removeItem('role'); };
export const save = ({ token, user }) => { localStorage.setItem('token', token); localStorage.setItem('role', user.role); };

export async function api(path, method = 'GET', body) {
  const { token } = session();
  const res = await fetch(`${API}/${path}`, { method, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }, body: body && JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) { logout(); window.location.assign('/login'); }
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}
