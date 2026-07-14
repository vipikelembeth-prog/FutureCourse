import api from './axios'

export const searchColleges = (filters) => api.post('/collegefinder/search', filters)
