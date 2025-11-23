import { Users } from "./user";

export interface Person {
  id?: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  user: Users;
}
