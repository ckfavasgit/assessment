import axios, { AxiosError } from 'axios'

const baseURL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api'

export function apiClient(token?: string) {
  const client = axios.create({
    baseURL,
    headers: {
      Accept: 'application/json',
    },
  })

  client.interceptors.request.use((config) => {
    if (token) {
      config.headers = config.headers ?? {}
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  })

  client.interceptors.response.use(
    (response) => response,
    (error: AxiosError<{ message?: string; errors?: Record<string, string[]> }>) => {
      if (error.response?.status === 422 && error.response.data?.errors) {
        // Flatten validation errors into a single message
        const errors = error.response.data.errors
        const messages = Object.entries(errors)
          .map(([field, messages]) => `${field}: ${messages.join(', ')}`)
          .join('; ')
        error.message = messages || error.response.data.message || 'Validation failed'
      } else if (error.response?.data?.message) {
        error.message = error.response.data.message
      }
      return Promise.reject(error)
    }
  )

  return client
}

