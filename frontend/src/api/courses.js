import api from './axios'

export const getCourses = () => api.get('/courses')
export const getCourse = (id) => api.get(`/courses/${id}`)
export const searchCourses = (q) => api.get('/courses/search', { params: { q } })
export const createCourse = (data) => api.post('/courses', data)
export const deleteCourse = (id) => api.delete(`/courses/${id}`)
export const getAiPopularCourses = () => api.get('/courses/ai-popular')
