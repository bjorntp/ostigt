import axios from 'axios';

const CSRF_COOKIE = 'XSRF-TOKEN';
const CSRF_HEADER = 'X-XSRF-TOKEN';
const TIMEOUT = 10_000;

function hasCookie(name: string): boolean {
  return document.cookie.split('; ').some((part) => part.startsWith(`${name}=`));
}

/**
 * The one axios instance for the Ostigt API. Sends the session cookie, and copies the XSRF-TOKEN cookie
 * into the X-XSRF-TOKEN header (axios does that itself). The backend rotates the token on login,
 * which is why the header is read from the cookie on every request.
 */
export const httpClient = axios.create({
  // Same origin by default (in dev Vite proxies /api). In production set VITE_API_URL,
  // e.g. https://api.cheese.example.com. An absolute URL is needed by the fetch adapter.
  baseURL: import.meta.env.VITE_API_URL || window.location.origin,
  timeout: TIMEOUT,
  adapter: 'fetch',
  withCredentials: true,
  withXSRFToken: true,
  xsrfCookieName: CSRF_COOKIE,
  xsrfHeaderName: CSRF_HEADER,
  // Spring expects repeated params as ?type=a&type=b, not type[]=a.
  paramsSerializer: { indexes: null },
});

// Writes need a CSRF token. Before the first one, ask the backend to set the cookie.
httpClient.interceptors.request.use(async (config) => {
  const method = (config.method ?? 'get').toLowerCase();
  if (method !== 'get' && !hasCookie(CSRF_COOKIE)) {
    await httpClient.get('/api/auth/csrf');
  }
  return config;
});
