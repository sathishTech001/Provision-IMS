import api from './axiosInstance'

export const loginApi = (data) => api.post('/auth/login', data)
export const registerApi = (data) => api.post('/auth/register', data)

// Products
export const getProductsApi = (params) => api.get('/products', { params })
export const getProductApi = (id) => api.get(`/products/${id}`)
export const createProductApi = (data) => api.post('/products', data)
export const updateProductApi = (id, data) => api.put(`/products/${id}`, data)
export const deleteProductApi = (id) => api.delete(`/products/${id}`)
export const uploadProductImageApi = (id, formData) =>
  api.post(`/products/${id}/image`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
export const getProductTimelineApi = (id) => api.get(`/products/${id}/timeline`)
export const getLowStockApi = () => api.get('/products/low-stock')
export const getOutOfStockApi = () => api.get('/products/out-of-stock')

// Categories
export const getCategoriesApi = () => api.get('/categories')
export const createCategoryApi = (data) => api.post('/categories', data)
export const updateCategoryApi = (id, data) => api.put(`/categories/${id}`, data)
export const deleteCategoryApi = (id) => api.delete(`/categories/${id}`)

// Suppliers
export const getSuppliersApi = () => api.get('/suppliers')
export const createSupplierApi = (data) => api.post('/suppliers', data)
export const updateSupplierApi = (id, data) => api.put(`/suppliers/${id}`, data)
export const deleteSupplierApi = (id) => api.delete(`/suppliers/${id}`)

// Stock
export const recordMovementApi = (data) => api.post('/stock/movement', data)
export const getStockMovementsApi = (params) => api.get('/stock/movements', { params })
export const getStockHistoryApi = (productId) => api.get(`/stock/history/${productId}`)

// Dashboard
export const getDashboardStatsApi = () => api.get('/dashboard/stats')

// Users
export const getUsersApi = () => api.get('/users')
export const toggleUserStatusApi = (id) => api.patch(`/users/${id}/toggle-status`)
