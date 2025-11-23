import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PetModul } from '../models/pet-modul';
import { Subject } from 'rxjs';
import { tap } from 'rxjs/operators';


@Injectable({
  providedIn: 'root',
})
export class PetService {
  private apiUrl ="http://localhost:8091/gateway-service/api/pet-service";

  private refreshNeeded$ = new Subject<void>();

  get refresh$() {
    return this.refreshNeeded$;
  }

  constructor(private http: HttpClient) {}

  listPet(): Observable<PetModul[]>{
    return this.http.get<PetModul[]>(this.apiUrl)
  }

  createPet(pet: PetModul) {
    return this.http.post(this.apiUrl, pet).pipe(
      tap(() => {
        this.refreshNeeded$.next();
      })
    );
  }

  deletePet(id: number) {
    return this.http.delete(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        this.refreshNeeded$.next();
      })
    )
  }

  updatePet(id: number, pet: PetModul){
    return this.http.put(`${this.apiUrl}/${id}`, pet).pipe(
      tap(() => {
        this.refreshNeeded$.next();
      })
    )
  }
}
