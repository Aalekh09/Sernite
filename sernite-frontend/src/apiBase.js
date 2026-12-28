const environment = import.meta.env || {};
const configuredApi = environment.VITE_API_URL?.trim();

export const API = (configuredApi || (environment.DEV ? 'http://localhost:5000/api' : '/api'))
  .replace(/\/+$/, '');
