import { http } from '../../lib/http'
import type { AuthResult } from '../../types/api'

export interface LoginInput {
  email: string
  password: string
}

export interface RegisterInput extends LoginInput {
  name: string
}

export async function login(input: LoginInput): Promise<AuthResult> {
  const { data } = await http.post<AuthResult>('/auth/login', input)
  return data
}

export async function register(input: RegisterInput): Promise<AuthResult> {
  const { data } = await http.post<AuthResult>('/auth/register', input)
  return data
}
