import { api } from '@/utils/api'
import { IDataResponse } from '@/store/interfaces/response.interface'
import { IEntity, IEntityUpsertPayload } from '@/store/interfaces/entity.interface'

export const advisorService = {
  getAll: () =>
    api.get<IDataResponse<IEntity[]>>('/advisors/getAll'),

  getByRut: (rut: string) =>
    api.get<IDataResponse<IEntity>>(`/advisors/getByRut/${rut}`),

  upsert: (payload: IEntityUpsertPayload) =>
    api.post<IDataResponse<IEntity>>('/advisors/upsert', payload),

  remove: (rut: string) =>
    api.delete<IDataResponse<IEntity[]>>(`/advisors/remove/${rut}`),
}
