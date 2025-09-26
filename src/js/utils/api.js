define(['utils/authState'], function (authState) {
  const API_BASE = 'http://localhost:9090';

  // Core fetch wrapper with token + auto refresh
  async function apiFetch(url, options = {}) {
    const opts = { ...options };
    opts.headers = opts.headers || {};

    // Attach access token if present
    if (authState.accessToken()) {
      opts.headers['Authorization'] = 'Bearer ' + authState.accessToken();
      if (!opts.headers['Content-Type'] && opts.method && opts.method !== 'GET') {
        opts.headers['Content-Type'] = 'application/json';
      }
    }
    opts.credentials = 'include';

    let response = await fetch(API_BASE + url, opts);

    // If token expired or unauthorized, attempt refresh
    if (response.status === 401 || response.status === 403) {
      const refreshed = await refreshToken();
      if (refreshed && authState.accessToken()) {
        opts.headers['Authorization'] = 'Bearer ' + authState.accessToken();
        response = await fetch(API_BASE + url, opts);
      } else {
        authState.clearAuth();
        window.location.hash = '#/login';
        throw new Error('Unauthorized. Redirecting to login.');
      }
    }

    return response;
  }

  // Refresh token endpoint
  async function refreshToken() {
    try {
      const res = await fetch('http://localhost:9091/auth/refreshAccessToken', {
        method: 'POST',
        credentials: 'include'
      });
      if (!res.ok) return false;
      const data = await res.json();
      if (data.accessToken) {
        authState.setAuth(data.accessToken, data.email || authState.email());
        return true;
      }
      return false;
    } catch (err) {
      console.error('Refresh token failed', err);
      return false;
    }
  }

  // ---------- Public API Helpers --------------------
  async function get(url) {
    const res = await apiFetch(url, { method: 'GET' });
    return res.ok ? res.json() : Promise.reject(await res.text());
  }

  async function post(url, body) {
    const res = await apiFetch(url, {
      method: 'POST',
      body: JSON.stringify(body)
    });
    return res.ok ? res.json() : Promise.reject(await res.text());
  }

  async function put(url, body) {
    const res = await apiFetch(url, {
      method: 'PUT',
      body: JSON.stringify(body)
    });
    return res.ok ? res.json() : Promise.reject(await res.text());
  }

  async function del(url) {
    const res = await apiFetch(url, { method: 'DELETE' });
    return res.ok ? res.json() : Promise.reject(await res.text());
  }

  // Exported interface
  return {
    get,
    post,
    put,
    del,
    fetch: apiFetch // low-level if you ever need custom usage
  };
});
