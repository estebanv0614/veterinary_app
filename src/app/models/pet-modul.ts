import { Person } from "./person";

export interface PetModul {
  id?: number;
  age: string;
  name: string;
  personId: Partial<Person>;
  race: string;
  specie: string;
}
