import type { UserRole } from "../response";

export interface User {
  id: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface UserPublic {
  id: string;
  email: string;
  role: UserRole;
}
