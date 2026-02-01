import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Customers
export const createCustomer = (data) => api.post('/customers', data)
export const getCustomers = () => api.get('/customers')

// Vehicles
export const createVehicle = (data) => api.post('/vehicles', data)
export const getVehicles = () => api.get('/vehicles')

// Services
export const createService = (data) => api.post('/services', data)
export const getServices = () => api.get('/services')
export const updateServiceStatus = (id, status) => api.put(`/services/${id}/status`, { status })
export const getService = (id) => api.get(`/services/${id}`)

// Bills
export const generateBill = (data) => api.post('/bills', data)
export const getBills = () => api.get('/bills')
export const getCompletedServices = () => api.get('/bills/completed-services')

// Dashboard
export const getDashboardStats = () => api.get('/dashboard/stats')
export const getDashboardCharts = (params) => api.get('/dashboard/charts', { params })

export default api

