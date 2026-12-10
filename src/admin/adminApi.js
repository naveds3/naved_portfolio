const DEFAULT_TIMEOUT_MS = 12000;

async function requestJson(url, options = {}) {
  const controller = new AbortController();
  const timeoutMs = options.timeoutMs || DEFAULT_TIMEOUT_MS;
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let res;
  try {
    res = await fetch(url, {
      credentials: 'same-origin',
      ...options,
      signal: controller.signal,
      headers: {
        'X-Admin-Request': '1',
        ...(options.body && !(options.body instanceof FormData)
          ? { 'Content-Type': 'application/json' }
          : {}),
        ...(options.headers || {}),
      },
    });
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Request timed out. Please check your connection and retry.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { raw: text };
  }

  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const adminApi = {
  getSession: () => requestJson('/api/auth/me', { timeoutMs: 10000 }),
  login: (username, password) =>
    requestJson('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  logout: () =>
    requestJson('/api/auth/logout', {
      method: 'POST',
    }),

  getPortfolio: () => requestJson('/api/portfolio', { cache: 'no-cache' }),
  getCaseStudies: () => requestJson('/api/case-studies', { cache: 'no-cache' }),

  savePortfolio: (portfolio) =>
    requestJson('/api/admin/portfolio', {
      method: 'PUT',
      body: JSON.stringify(portfolio),
      timeoutMs: 25000,
    }),
  saveCaseStudies: (caseStudies) =>
    requestJson('/api/admin/case-studies', {
      method: 'PUT',
      body: JSON.stringify(caseStudies),
      timeoutMs: 25000,
    }),
  resetContent: (target = 'all') =>
    requestJson('/api/admin/reset', {
      method: 'POST',
      body: JSON.stringify({ target }),
    }),

  listMedia: () => requestJson('/api/admin/media'),
  uploadMedia: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return requestJson('/api/admin/media', {
      method: 'POST',
      body: formData,
      timeoutMs: 60000,
    });
  },
  deleteMedia: (id) =>
    requestJson(`/api/admin/media/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  listBackups: () => requestJson('/api/admin/backups'),
  restoreBackup: (id) =>
    requestJson('/api/admin/backups/restore', {
      method: 'POST',
      body: JSON.stringify({ id }),
    }),

  getSecurityStatus: () => requestJson('/api/admin/security'),
  revokeAllSessions: () =>
    requestJson('/api/admin/sessions/revoke-all', {
      method: 'POST',
    }),
};
