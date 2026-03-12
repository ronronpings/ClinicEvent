export const API_BASE = '/api';

export function getToken() {
  return localStorage.getItem('cms_token') || '';
}

export function setToken(token) {
  localStorage.setItem('cms_token', token);
}

export function clearToken() {
  localStorage.removeItem('cms_token');
}

function getCsrfToken(){
    return document.querySelector('meta[name="csrf-token"]')?.content || '';
}

export async function apiFetch(path, options = {}) {
  const token = getToken();
  const csrfToken = getCsrfToken();

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {}),
    },
  });

  if (res.status === 401) {
    clearToken();
    throw new Error('Unauthorized');
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || 'Request failed');
  }

  return data;
}
