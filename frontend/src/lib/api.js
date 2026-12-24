import axios from 'axios'

const TOKEN_KEY = 'glowgo_token'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const saveToken = (token) =>
  token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY)

export const api = axios.create({ baseURL: `${import.meta.env.VITE_API_URL ?? ''}/api` })

api.interceptors.request.use((request) => {
  const token = getToken()
  if (token) request.headers.Authorization = `Bearer ${token}`
  return request
})

export const errorMessage = (err) =>
  err.response?.data?.message ?? 'Could not reach the server. Please try again.'
