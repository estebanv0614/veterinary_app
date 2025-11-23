export interface Users {
  id?: number;
  username: string;
  password?: string;
  role: Role;
  status: boolean;
  createdAt?: Date;
  updateAt?: Date | null;
}

export enum Role {
  ROOT = 'ADMIN',
  CLIENT = 'CLIENT',
  VETERINARIAN = 'VETERINARIAN'
}
