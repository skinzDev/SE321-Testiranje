const API_BASE = '/api';

async function request(url, options = {}) {
  const config = {
    headers: {
      'Content-Type': 'application/json',
    },
    ...options,
  };

  const userString = localStorage.getItem('user');
  if (userString) {
    try {
      const user = JSON.parse(userString);
      if (user.token) {
        config.headers['Authorization'] = `Bearer ${user.token}`;
      }
    } catch (e) {
      // Ignore
    }
  }

  const response = await fetch(`${API_BASE}${url}`, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Došlo je do greške');
  }

  return data;
}

// Auth
export const authApi = {
  login: (credentials) => request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  }),
  register: (userData) => request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  }),
};

// Products
export const productApi = {
  getAll: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.search) params.append('search', filters.search);
    if (filters.category) params.append('category', filters.category);
    if (filters.brand) params.append('brand', filters.brand);
    if (filters.carBrand) params.append('carBrand', filters.carBrand);
    const query = params.toString();
    return request(`/products${query ? `?${query}` : ''}`);
  },
  getById: (id) => request(`/products/${id}`),
  getFilters: () => request('/products/filters'),
  create: (product) => request('/products', {
    method: 'POST',
    body: JSON.stringify(product),
  }),
  update: (id, product) => request(`/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(product),
  }),
  delete: (id) => request(`/products/${id}`, { method: 'DELETE' }),
};

// Orders
export const orderApi = {
  create: (orderData) => request('/orders', {
    method: 'POST',
    body: JSON.stringify(orderData),
  }),
  getAll: (status) => request(`/orders${status ? `?status=${status}` : ''}`),
  getMyOrders: (userId) => request(`/orders/my/${userId}`),
  updateStatus: (id, status) => request(`/orders/${id}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status }),
  }),
};

// Notifications
export const notificationApi = {
  create: (data) => request('/notifications', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
};

// Special Orders
export const specialOrderApi = {
  create: (data) => request('/special-orders', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  getAll: () => request('/special-orders'),
  getMySpecialOrders: (userId) => request(`/special-orders/my/${userId}`),
  respond: (id, response) => request(`/special-orders/${id}`, {
    method: 'PUT',
    body: JSON.stringify(response),
  }),
};

// Admin
export const adminApi = {
  createEmployee: (data) => request('/admin/employees', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  getEmployees: () => request('/admin/employees'),
  deleteEmployee: (id) => request(`/admin/employees/${id}`, { method: 'DELETE' }),
};
