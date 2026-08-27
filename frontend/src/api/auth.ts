import type { User } from '../types'
import { apiClient } from './client'

interface TokenResponse {
  access_token: string
  token_type: string
}

export function register(email: string, password: string) {
  return apiClient.post<TokenResponse>('/auth/register', { email, password })
}

export function login(email: string, password: string) {
  const form = new URLSearchParams({ username: email, password })
  return apiClient.postForm<TokenResponse>('/auth/login', form)
}

export function fetchCurrentUser() {
  return apiClient.get<User>('/auth/me')
}
