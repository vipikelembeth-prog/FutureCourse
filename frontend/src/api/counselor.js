import api from './axios'

export const getMyStudents = () => api.get('/counselor/my-students')
export const getMyRecommendations = () => api.get('/counselor/my-recommendations')
export const addRecommendation = (studentId, recommendation) =>
  api.post(`/counselor/recommend/${studentId}`, JSON.stringify(recommendation), {
    headers: { 'Content-Type': 'application/json' },
  })
export const getRecommendations = (studentId) => api.get(`/counselor/recommendations/${studentId}`)
export const assignStudent = (studentId) => api.post(`/counselor/assign/${studentId}`)
export const assignStudentToCounselor = (counselorId, studentId) =>
  api.post(`/counselor/assign/${counselorId}/student/${studentId}`)
