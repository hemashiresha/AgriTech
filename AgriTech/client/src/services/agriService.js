import api from './api';

export const PRODUCT_CATEGORIES = [
  'Fruits',
  'Vegetables',
  'Rice',
  'Grains',
  'Pulses',
  'Organic Products',
  'Other Agricultural Products',
];

export const ORDER_STATUSES = [
  'Pending',
  'Accepted',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export const SOIL_TYPES = [
  'Alluvial',
  'Black Cotton',
  'Red & Yellow',
  'Laterite',
  'Loamy',
  'Sandy',
  'Clay',
  'Other',
];

export const WATER_OPTIONS = [
  'Canal Irrigation',
  'Borewell',
  'River / Lake',
  'Drip Irrigation',
  'Abundant (24x7)',
  'Moderate',
  'Rainfed',
];

export const USER_ROLES = [
  'Farmer',
  'Customer',
  'Agricultural Shop',
  'Juice Business',
  'Goshala',
  'Landowner',
  'Admin',
];

export const getDashboardRouteByRole = (role) => {
  switch (role) {
    case 'Farmer':
      return '/dashboard/farmer';
    case 'Customer':
      return '/dashboard/customer';
    case 'Agricultural Shop':
      return '/dashboard/shop';
    case 'Juice Business':
      return '/dashboard/juice';
    case 'Goshala':
      return '/dashboard/goshala';
    case 'Landowner':
      return '/dashboard/landowner';
    case 'Admin':
      return '/dashboard/admin';
    default:
      return '/dashboard/customer';
  }
};

// Products
export const productService = {
  getAll: (params = {}) => api.get('/products', { params }),
  getById: (id) => api.get(`/products/${id}`),
  getMyListings: () => api.get('/products/my/listings'),
  create: (formData) => api.post('/products', formData),
  update: (id, formData) => api.put(`/products/${id}`, formData),
  toggleAvailability: (id) => api.patch(`/products/${id}/availability`),
  remove: (id) => api.delete(`/products/${id}`),
};

// Offers
export const offerService = {
  getActive: (params = {}) => api.get('/offers', { params }),
  getMyOffers: () => api.get('/offers/my'),
  create: (data) => api.post('/offers', data),
  toggle: (id) => api.patch(`/offers/${id}/toggle`),
  remove: (id) => api.delete(`/offers/${id}`),
};

// Cart
export const cartService = {
  get: () => api.get('/cart'),
  add: (productId, quantity = 1) => api.post('/cart/add', { productId, quantity }),
  update: (productId, quantity) => api.put('/cart/update', { productId, quantity }),
  remove: (productId) => api.delete(`/cart/remove/${productId}`),
  clear: () => api.delete('/cart/clear'),
};

// Orders
export const orderService = {
  place: (data) => api.post('/orders', data),
  getMyOrders: () => api.get('/orders/my'),
  getFarmerOrders: () => api.get('/orders/farmer'),
  getById: (id) => api.get(`/orders/${id}`),
  updateStatus: (id, status, note = '') =>
    api.patch(`/orders/${id}/status`, { status, note }),
};

// Lands
export const landService = {
  getAll: (params = {}) => api.get('/lands', { params }),
  getById: (id) => api.get(`/lands/${id}`),
  getMyListings: () => api.get('/lands/my/listings'),
  create: (formData) => api.post('/lands', formData),
  update: (id, formData) => api.put(`/lands/${id}`, formData),
  toggleAvailability: (id) => api.patch(`/lands/${id}/availability`),
  remove: (id) => api.delete(`/lands/${id}`),
};

// Lease Requests
export const leaseService = {
  create: (data) => api.post('/leases', data),
  getMyRequests: () => api.get('/leases/my'),
  getLandownerRequests: () => api.get('/leases/landowner'),
  updateStatus: (id, status, landownerNotes = '') =>
    api.patch(`/leases/${id}/status`, { status, landownerNotes }),
};

// Complaints
export const complaintService = {
  create: (data) => api.post('/complaints', data),
  getMyComplaints: () => api.get('/complaints/my'),
  getAllAdmin: (params = {}) => api.get('/complaints', { params }),
  updateStatus: (id, data) => api.patch(`/complaints/${id}/status`, data),
};

// Admin
export const adminService = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (params = {}) => api.get('/admin/users', { params }),
  toggleUserStatus: (id) => api.patch(`/admin/users/${id}/toggle-status`),
  updateUserRole: (id, role) => api.patch(`/admin/users/${id}/role`, { role }),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getOrders: (params = {}) => api.get('/admin/orders', { params }),
};

// Contact
export const contactService = {
  submit: (data) => api.post('/contact', data),
};
