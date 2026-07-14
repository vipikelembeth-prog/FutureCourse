import api from './axios'

export const getAllUsers = () => api.get('/users')
export const getPendingUsers = () => api.get('/users/pending')
export const getStudents = () => api.get('/users/students')
export const getCounselors = () => api.get('/users/counselors')
export const approveUser = (id) => api.put(`/users/${id}/approve`)
export const rejectUser = (id) => api.put(`/users/${id}/reject`)
