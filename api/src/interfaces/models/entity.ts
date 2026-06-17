export interface Entity {
  rut: string;
  name: string;
  isCompany: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}
