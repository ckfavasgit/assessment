import { useMemo, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { apiClient } from '../api/client'

const STORAGE_KEY = 'auth_token'
const USER_KEY = 'auth_user'

export type User = {
  id: number
  name: string
  email: string
  role: string
}

export function useLogin() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(STORAGE_KEY))
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem(USER_KEY)
    return stored ? JSON.parse(stored) : null
  })

  const login = useMutation({
    mutationFn: async (vars: { email: string; password: string }) => {
      const res = await apiClient().post('/auth/login', {
        email: vars.email,
        password: vars.password,
        device_name: 'frontend',
      })
      return res.data as { token: string; user: User }
    },
    onSuccess: (data) => {
      localStorage.setItem(STORAGE_KEY, data.token)
      localStorage.setItem(USER_KEY, JSON.stringify(data.user))
      setToken(data.token)
      setUser(data.user)
    },
  })

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem(USER_KEY)
    setToken(null)
    setUser(null)
  }

  return useMemo(() => ({ token, user, login, logout }), [token, user, login])
}

