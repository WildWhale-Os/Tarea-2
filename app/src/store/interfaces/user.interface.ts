import type { UserRole } from './response.interface'

export interface IUser {
  id: string
  email: string
  role: UserRole
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface IUserUpsertPayload {
  id?: string
  email: string
  role: UserRole
  password?: string
}
