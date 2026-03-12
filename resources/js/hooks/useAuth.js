import { useEffect, useState } from 'react';
import { apiFetch, setToken, clearToken, getToken } from '../lib/api';

export function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }

    apiFetch('/v1/cms/me')
      .then(setUser)
      .catch(() => {
        clearToken();
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const data = await apiFetch('/v1/cms/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    setToken(data.token);
    const me = await apiFetch('/v1/cms/me');
    setUser(me);
    return me;
  }

  async function logout() {
    try {
      await apiFetch('/v1/cms/logout', { method: 'POST' });
    } catch (_) {}
    clearToken();
    setUser(null);
  }

  return { user, loading, login, logout };
}
