import { api } from '@/utils/api'
import { IDataResponse } from '@/store/interfaces/response.interface'
import { IEntity, IEntityUpsertPayload } from '@/store/interfaces/entity.interface'

export const supplierService = {
  getAll: () =>
    api.get<IDataResponse<IEntity[]>>('/suppliers/getAll'),

  getByRut: (rut: string) =>
    api.get<IDataResponse<IEntity>>(`/suppliers/getByRut/${rut}`),

  upsert: (payload: IEntityUpsertPayload) =>
    api.post<IDataResponse<IEntity>>('/suppliers/upsert', payload),

  remove: (rut: string) =>
    api.delete<IDataResponse<IEntity[]>>(`/suppliers/remove/${rut}`),
}
