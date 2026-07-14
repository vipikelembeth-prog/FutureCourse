import api from './axios'

export const getRoadmap = () => api.get('/roadmap')
