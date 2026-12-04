import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

export const getHealth = () => api.get('/health')
export const predict = (data) => api.post('/predict', data)
export const calculateIndices = (data) => api.post('/calculate-indices', data)
export const sendIoT = (data) => api.post('/iot/live', data)
export const getHistory = (limit = 50) => api.get('/history', { params: { limit } })
export const getLocations = () => api.get('/locations')
export const addLocation = (data) => api.post('/locations', data)
export const getModelMetrics = () => api.get('/model-metrics')
export const downloadReport = (data) =>
  api.post('/report', data, { responseType: 'blob' })

export default api
