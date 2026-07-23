import axios from 'axios'

const BASE = `${import.meta.env.VITE_API_URL || ''}/api`

// In-memory token — not in localStorage, so XSS can't steal it
let _token = null
export const setToken = (t) => {
  _token = t
}
export const clearToken = () => {
  _token = null
}

const api = axios.create({ baseURL: BASE, withCredentials: true })

api.interceptors.request.use((config) => {
  if (_token) config.headers.Authorization = `Bearer ${_token}`
  return config
})

let _refreshing = false
let _queue = []

const processQueue = (error, token = null) => {
  _queue.forEach(({ resolve, reject }) => (error ? reject(error) : resolve(token)))
  _queue = []
}

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config
    const isAuthRoute = /\/(login|register|refresh|reset-password|forgot-password)/.test(
      original?.url ?? ''
    )

    if (err.response?.status === 401 && !isAuthRoute && !original._retry) {
      if (_refreshing) {
        return new Promise((resolve, reject) => _queue.push({ resolve, reject })).then((token) => {
          original.headers.Authorization = `Bearer ${token}`
          return api(original)
        })
      }

      original._retry = true
      _refreshing = true

      try {
        const { data } = await axios.post(`${BASE}/auth/refresh`, {}, { withCredentials: true })
        _token = data.token
        processQueue(null, data.token)
        original.headers.Authorization = `Bearer ${data.token}`
        return api(original)
      } catch (refreshErr) {
        processQueue(refreshErr)
        _token = null
        localStorage.removeItem('user')
        window.location.href = '/login'
        return Promise.reject(refreshErr)
      } finally {
        _refreshing = false
      }
    }

    return Promise.reject(err)
  }
)

export default api
