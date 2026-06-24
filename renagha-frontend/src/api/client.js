const API_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '');
export const BACKEND_URL = API_URL.replace(/\/api$/, '');

export class ApiError extends Error {
  constructor(message, status, errors = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

function toQueryString(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, String(value));
    }
  });
  const string = query.toString();
  return string ? `?${string}` : '';
}

async function request(path, options = {}) {
  const {
    method = 'GET',
    body,
    token,
    signal,
    isFormData = false,
  } = options;

  const headers = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body && !isFormData) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
      signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError('Tidak dapat terhubung ke Laravel API. Pastikan php artisan serve aktif.', 0);
  }

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    throw new ApiError(
      payload?.message || 'Permintaan tidak dapat diproses.',
      response.status,
      payload?.errors || {},
    );
  }

  return payload;
}

export const api = {
  asset(path) {
    if (!path) return '';
    if (/^https?:\/\//i.test(path)) return path;
    return `${BACKEND_URL}/${String(path).replace(/^\//, '')}`;
  },

  getGames: (options) => request('/games', options),
  getGame: (slug, options) => request(`/games/${encodeURIComponent(slug)}`, options),
  createOrder: (payload) => request('/orders', { method: 'POST', body: payload }),
  getOrder: (orderNumber, options) => request(`/orders/${encodeURIComponent(orderNumber)}`, options),

  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  me: (token) => request('/auth/me', { token }),
  logout: (token) => request('/auth/logout', { method: 'POST', token }),

  getAdminDashboard: (token) => request('/admin/dashboard', { token }),
  getAdminGames: (token) => request('/admin/games', { token }),
  createGame: (formData, token) => request('/admin/games', {
    method: 'POST', body: formData, token, isFormData: true,
  }),
  updateGame: (slug, formData, token) => {
    formData.set('_method', 'PATCH');
    return request(`/admin/games/${encodeURIComponent(slug)}`, {
      method: 'POST', body: formData, token, isFormData: true,
    });
  },
  deleteGame: (slug, token) => request(`/admin/games/${encodeURIComponent(slug)}`, {
    method: 'DELETE', token,
  }),

  getAdminProducts: (token) => request('/admin/products', { token }),
  createProduct: (payload, token) => request('/admin/products', {
    method: 'POST', body: payload, token,
  }),
  updateProduct: (id, payload, token) => request(`/admin/products/${id}`, {
    method: 'PATCH', body: payload, token,
  }),
  deleteProduct: (id, token) => request(`/admin/products/${id}`, {
    method: 'DELETE', token,
  }),

  getAdminOrders: (params, token) => request(`/admin/orders${toQueryString(params)}`, { token }),
  updateOrderStatus: (orderNumber, payload, token) => request(`/admin/orders/${encodeURIComponent(orderNumber)}/status`, {
    method: 'PATCH', body: payload, token,
  }),
  deleteOrder: (orderNumber, token) => request(`/admin/orders/${encodeURIComponent(orderNumber)}`, {
    method: 'DELETE', token,
  }),
};
