import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import * as authApi from '../api/auth'
import { setAuthToken } from '../api/client'
import type { User } from '../types'
import { AuthContext } from './auth-context'

const TOKEN_STORAGE_KEY = 'task-manager-token'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)))

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY)
    if (!token) return

    setAuthToken(token)
    authApi
      .fetchCurrentUser()
      .then(setUser)
      .catch(() => {
        localStorage.removeItem(TOKEN_STORAGE_KEY)
        setAuthToken(null)
      })
      .finally(() => setIsLoading(false))
  }, [])

  async function authenticate(request: Promise<{ access_token: string }>) {
    const { access_token } = await request
    localStorage.setItem(TOKEN_STORAGE_KEY, access_token)
    setAuthToken(access_token)
    setUser(await authApi.fetchCurrentUser())
  }

  async function login(email: string, password: string) {
    await authenticate(authApi.login(email, password))
  }

  async function register(email: string, password: string) {
    await authenticate(authApi.register(email, password))
  }

  function logout() {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    setAuthToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
