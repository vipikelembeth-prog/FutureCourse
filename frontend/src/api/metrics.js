import api from './axios'

export const getMetricsSummary = (windowMinutes = 60) =>
  api.get('/metrics/summary', { params: { windowMinutes } })
export const getMetricsEndpoints = (windowMinutes = 60) =>
  api.get('/metrics/endpoints', { params: { windowMinutes } })
export const getMetricsRecent = (count = 100) => api.get('/metrics/recent', { params: { count } })
