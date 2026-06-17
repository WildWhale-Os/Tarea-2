export interface IDataResponse<T = unknown> {
  success: boolean
  data: T | null
  error: string | null
  requestId?: string
}

export type UserRole = 'admin' | 'editor' | 'viewer'
