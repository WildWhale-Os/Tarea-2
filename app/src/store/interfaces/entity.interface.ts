export interface IEntity {
  rut: string
  name: string
  isCompany: boolean
}

export interface IEntityUpsertPayload {
  rut: string
  name: string
  isCompany: boolean
}
