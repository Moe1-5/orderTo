import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

export const authApi = {
  login: (username: string, password: string) =>
    api.post('/auth/login', null, { params: { username, password } }),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  signup: (data: { username: string; password: string; role: string }) =>
    api.post('/auth/signup', data),
};

export const ownerApi = {
  getCategories: () => api.get('/owner/categories'),
  createCategory: (data: { name: string; display_order: number }) =>
    api.post('/owner/categories', data),
  updateCategory: (id: string, data: { name: string; display_order: number }) =>
    api.put(`/owner/categories/${id}`, data),
  deleteCategory: (id: string) => api.delete(`/owner/categories/${id}`),
  getMenuItems: () => api.get('/owner/menu-items'),
  getMenuItem: (id: string) => api.get(`/owner/menu-items/${id}`),
  createMenuItem: (data: any) => api.post('/owner/menu-items', data),
  updateMenuItem: (id: string, data: any) => api.put(`/owner/menu-items/${id}`, data),
  deleteMenuItem: (id: string) => api.delete(`/owner/menu-items/${id}`),
  addIngredient: (itemId: string, data: { name: string; is_default: boolean }) =>
    api.post(`/owner/menu-items/${itemId}/ingredients`, data),
  removeIngredient: (itemId: string, ingId: string) =>
    api.delete(`/owner/menu-items/${itemId}/ingredients/${ingId}`),
  addExtra: (itemId: string, data: { name: string; price: number }) =>
    api.post(`/owner/menu-items/${itemId}/extras`, data),
  removeExtra: (itemId: string, extraId: string) =>
    api.delete(`/owner/menu-items/${itemId}/extras/${extraId}`),
};

export const clientApi = {
  getCategories: () => api.get('/client/categories'),
  getMenuItem: (id: string) => api.get(`/client/menu-items/${id}`),
  createOrder: (data: any) => api.post('/client/orders', data),
  getOrder: (id: string) => api.get(`/client/orders/${id}`),
};

export default api;
