import { api } from '@/utils/api'
import { IDataResponse } from '@/store/interfaces/response.interface'
import { ILoginPayload, IAuthUser } from '@/store/interfaces/auth.interface'

export const authService = {
  login: (payload: ILoginPayload) =>
    api.post<IDataResponse<{ accessToken: string }>>('/auth/login', payload),

  logout: () =>
    api.post<IDataResponse<{ message: string }>>('/auth/logout'),

  me: () =>
    api.get<IDataResponse<IAuthUser>>('/auth/me'),
}
