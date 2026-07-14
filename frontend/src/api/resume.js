import api from './axios'

export const getResumeData = () => api.get('/resume')
