import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
})

// Clerk's getToken() only exists inside React, so UserContext hands it to us here.
let getToken = null
export const setTokenGetter = (fn) => {
  getToken = fn
}

// Attach the Clerk session token to every request (the backend verifies it)
api.interceptors.request.use(async (config) => {
  if (getToken) {
    const token = await getToken()
    if (token) config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Turn any axios error into a readable message
export const errorMessage = (err) =>
  err.response?.data?.message ||
  (err.request ? 'Cannot reach the server. Is the backend running on port 3001?' : err.message)

export default api
