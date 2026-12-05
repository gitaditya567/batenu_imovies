const PUBLIC_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const INTERNAL_URL = process.env.API_URL_INTERNAL || PUBLIC_URL;

export class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
  /** { field: message } map, handy for showing errors next to inputs. */
  get fieldErrors() {
    return Object.fromEntries((this.details || []).map((d) => [d.field, d.message]));
  }
}

export function toQuery(params = {}) {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && !v.length)) sp.set(k, Array.isArray(v) ? v.join(',') : v);
  });
  const s = sp.toString();
  return s ? `?${s}` : '';
}

export async function api(path, { method = 'GET', body, headers, ...init } = {}) {
  const base = typeof window === 'undefined' ? INTERNAL_URL : PUBLIC_URL;
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
  const res = await fetch(`${base}${path}`, {
    method,
    credentials: 'include',
    headers: isForm ? headers : { 'Content-Type': 'application/json', ...headers },
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    ...init,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.message || 'Não foi possível concluir. Tente novamente.', data.details);
  return data;
}

/** Server-side fetch for public pages: never throws, so a page still renders if the API is down. */
export async function apiSafe(path, fallback, revalidate = 60) {
  try {
    return await api(path, { next: { revalidate } });
  } catch {
    return fallback;
  }
}
