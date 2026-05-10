const API_BASE = import.meta.env.VITE_API_URL || '/api'

function readStoredToken() {
  try {
    return JSON.parse(localStorage.getItem('estore_user'))?.token
  } catch {
    return null
  }
}

async function request(path, options = {}) {
  const token = readStoredToken()
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  })

  if (!response.ok) {
    const message = await response.text()
    throw new Error(message || `Erreur API ${response.status}`)
  }

  if (response.status === 204) {
    return null
  }

  return response.json()
}

export const api = {
  getCategories: () => request('/categories'),
  createCategory: (payload) =>
    request('/categories', { method: 'POST', body: JSON.stringify(payload) }),
  updateCategory: (id, payload) =>
    request(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteCategory: (id) => request(`/categories/${id}`, { method: 'DELETE' }),

  getProducts: (params = {}) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, value]) => value !== '' && value != null),
    )
    return request(`/products${query.size ? `?${query}` : ''}`)
  },
  getProduct: (id) => request(`/products/${id}`),
  createProduct: (payload) =>
    request('/products', { method: 'POST', body: JSON.stringify(payload) }),
  updateProduct: (id, payload) =>
    request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  updateProductStock: (id, payload) =>
    request(`/products/${id}/stock`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteProduct: (id) => request(`/products/${id}`, { method: 'DELETE' }),

  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),

  getCart: (userId) => request(`/cart/${userId}`),
  addCartItem: (payload) =>
    request('/cart/items', { method: 'POST', body: JSON.stringify(payload) }),
  updateCartItem: (itemId, payload) =>
    request(`/cart/items/${itemId}`, { method: 'PUT', body: JSON.stringify(payload) }),
  removeCartItem: (itemId) => request(`/cart/items/${itemId}`, { method: 'DELETE' }),
  checkout: (payload) =>
    request('/cart/checkout', { method: 'POST', body: JSON.stringify(payload) }),

  getOrders: () => request('/orders'),
  getUserOrders: (userId) => request(`/orders/user/${userId}`),
  updateOrderStatus: (id, payload) =>
    request(`/orders/${id}/status`, { method: 'PUT', body: JSON.stringify(payload) }),

  getUsers: () => request('/users'),
  updateUser: (id, payload) =>
    request(`/users/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  getProfile: (userId) => request(`/users/${userId}/profile`),
  updateProfile: (userId, payload) =>
    request(`/users/${userId}/profile`, { method: 'PUT', body: JSON.stringify(payload) }),

  getBrands: () => request('/brands'),
  createBrand: (payload) =>
    request('/admin/brands', { method: 'POST', body: JSON.stringify(payload) }),
  updateBrand: (id, payload) =>
    request(`/admin/brands/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteBrand: (id) => request(`/admin/brands/${id}`, { method: 'DELETE' }),

  getProductReviews: (productId) => request(`/products/${productId}/reviews`),
  getAdminReviews: () => request('/admin/reviews'),
  createReview: (payload) =>
    request('/reviews', { method: 'POST', body: JSON.stringify(payload) }),
  deleteReview: (id) => request(`/admin/reviews/${id}`, { method: 'DELETE' }),

  getWishlist: (userId) => request(`/wishlists/${userId}`),
  addWishlist: (payload) =>
    request('/wishlists', { method: 'POST', body: JSON.stringify(payload) }),
  removeWishlist: (id) => request(`/wishlists/${id}`, { method: 'DELETE' }),

  createComplaint: (payload) =>
    request('/complaints', { method: 'POST', body: JSON.stringify(payload) }),
  getMyComplaints: (userId) => request(`/complaints/my-complaints/${userId}`),
  getAdminComplaints: () => request('/admin/complaints'),
  updateComplaintStatus: (id, payload) =>
    request(`/admin/complaints/${id}/status`, { method: 'PUT', body: JSON.stringify(payload) }),

  createReturn: (payload) =>
    request('/returns', { method: 'POST', body: JSON.stringify(payload) }),
  getAdminReturns: () => request('/admin/returns'),
  updateReturnStatus: (id, payload) =>
    request(`/admin/returns/${id}/status`, { method: 'PUT', body: JSON.stringify(payload) }),

  getPromotions: () => request('/admin/promotions'),
  createPromotion: (payload) =>
    request('/admin/promotions', { method: 'POST', body: JSON.stringify(payload) }),
  updatePromotion: (id, payload) =>
    request(`/admin/promotions/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deletePromotion: (id) => request(`/admin/promotions/${id}`, { method: 'DELETE' }),
}
