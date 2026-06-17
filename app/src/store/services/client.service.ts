import { api } from '@/utils/api'
import { IDataResponse } from '@/store/interfaces/response.interface'
import { IEntity, IEntityUpsertPayload } from '@/store/interfaces/entity.interface'

export const clientService = {
  getAll: () =>
    api.get<IDataResponse<IEntity[]>>('/clients/getAll'),

  getByRut: (rut: string) =>
    api.get<IDataResponse<IEntity>>(`/clients/getByRut/${rut}`),

  upsert: (payload: IEntityUpsertPayload) =>
    api.post<IDataResponse<IEntity>>('/clients/upsert', payload),

  remove: (rut: string) =>
    api.delete<IDataResponse<IEntity[]>>(`/clients/remove/${rut}`),
}
