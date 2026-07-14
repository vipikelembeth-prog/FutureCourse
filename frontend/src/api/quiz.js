import api from './axios'

export const getQuestions = () => api.get('/quiz/questions')
export const submitQuiz = (data) => api.post('/quiz/submit', data)
export const getMyResults = () => api.get('/quiz/results/my')
export const getAllResults = () => api.get('/quiz/results')
export const getStudentResults = (studentId) => api.get(`/quiz/results/student/${studentId}`)
