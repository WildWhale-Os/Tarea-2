import { api } from '@/utils/api'
import { IDataResponse } from '@/store/interfaces/response.interface'
import { IUser, IUserUpsertPayload } from '@/store/interfaces/user.interface'

export const userService = {
  getAll: () =>
    api.get<IDataResponse<IUser[]>>('/users/getAll'),

  getById: (id: string) =>
    api.get<IDataResponse<IUser>>(`/users/getById/${id}`),

  upsert: (payload: IUserUpsertPayload) =>
    api.post<IDataResponse<IUser>>('/users/upsert', payload),

  remove: (id: string) =>
    api.delete<IDataResponse<IUser[]>>(`/users/remove/${id}`),
}
