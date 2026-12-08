const RAW_API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
const API_BASE = RAW_API_URL.endsWith('/api/v1')
  ? RAW_API_URL
  : `${RAW_API_URL}/api/v1`;

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return data;
}

export const authApi = {
  login: (credentials) =>
    request('/auth/login', { method: 'POST', body: credentials }),
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: payload }),
  me: (token) => request('/auth/me', { token }),
};

export const hubApi = {
  getAll: () => request('/hubs'),
};

export const parcelApi = {
  create: (payload, token) =>
    request('/parcels', { method: 'POST', body: payload, token }),
  getMyParcels: (token) => request('/parcels/my', { token }),
  cancel: (id, token) =>
    request(`/parcels/${id}/cancel`, { method: 'PATCH', token }),
  getAll: (token) => request('/parcels', { token }),
  updateStatus: (id, status, token) =>
    request(`/parcels/${id}/status`, {
      method: 'PATCH',
      body: { status },
      token,
    }),
};
