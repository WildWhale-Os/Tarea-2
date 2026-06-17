import type { UserRole } from './response.interface'

export interface ILoginPayload {
  email: string
  password: string
}

export interface ITokenPayload {
  sub: string
  email: string
  role: UserRole
  exp: number
  iat: number
}

export interface IAuthUser {
  id: string
  email: string
  role: UserRole
}
