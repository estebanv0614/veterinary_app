import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Users } from '../models/user';
import { Person } from '../models/person';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private apiUrl = 'http://localhost:8091/gateway-service/public/api/person-service';


  constructor(private http: HttpClient){}

  getUsers(): Observable<Users[]>{
    return this.http.get<Users[]>(this.apiUrl);
  }

  savePerson(person: Person): Observable<any> {
    return this.http.post(this.apiUrl, person)
  }
}
