import apiClient, { extractErrorMessage } from './client';

export { extractErrorMessage };

export const authApi = {
  register: (data) => apiClient.post('/auth/register', data),
  login: (data) => apiClient.post('/auth/login', data),
  me: () => apiClient.get('/auth/me'),
  updateMe: (data) => apiClient.put('/auth/me', data),
  addAddress: (data) => apiClient.post('/auth/me/addresses', data),
  deleteAddress: (id) => apiClient.delete(`/auth/me/addresses/${id}`),
};

export const categoryApi = {
  list: () => apiClient.get('/categories'),
  bySlug: (slug) => apiClient.get(`/categories/${slug}`),
  create: (data) => apiClient.post('/categories', data),
  update: (id, data) => apiClient.put(`/categories/${id}`, data),
  remove: (id) => apiClient.delete(`/categories/${id}`),
};

export const productApi = {
  list: (params) => apiClient.get('/products', { params }),
  byId: (id) => apiClient.get(`/products/id/${id}`),
  bySlug: (slug) => apiClient.get(`/products/${slug}`),
  related: (slug) => apiClient.get(`/products/${slug}/related`),
  create: (data) => apiClient.post('/products', data),
  update: (id, data) => apiClient.put(`/products/${id}`, data),
  remove: (id) => apiClient.delete(`/products/${id}`),
  review: (id, data) => apiClient.post(`/products/${id}/reviews`, data),
};

export const cartApi = {
  get: () => apiClient.get('/cart'),
  addItem: (data) => apiClient.post('/cart/items', data),
  updateItem: (itemId, data) => apiClient.put(`/cart/items/${itemId}`, data),
  removeItem: (itemId) => apiClient.delete(`/cart/items/${itemId}`),
  clear: () => apiClient.delete('/cart'),
};

export const orderApi = {
  create: (data) => apiClient.post('/orders', data),
  mine: () => apiClient.get('/orders/mine'),
  byId: (id) => apiClient.get(`/orders/${id}`),
  all: (params) => apiClient.get('/orders', { params }),
  updateStatus: (id, data) => apiClient.put(`/orders/${id}/status`, data),
};
