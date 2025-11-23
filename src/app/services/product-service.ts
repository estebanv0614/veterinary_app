import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ProductModel } from '../models/product-model';
import { Subject } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private apiUrl = 'http://localhost:8091/gateway-service/api/product-service';

  private refreshNeeded$ = new Subject<void>();

  get refresh$() {
    return this.refreshNeeded$;
  }

  constructor(private http: HttpClient) {}

  listProduct(): Observable<ProductModel[]> {
    return this.http.get<ProductModel[]>(this.apiUrl);
  }

  createProduc(product: ProductModel) {
    return this.http.post(this.apiUrl, product).pipe(
      tap(() => {
        this.refreshNeeded$.next();
      })
    );
  }

  deleteProduct(id: number) {
    return this.http.delete(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        this.refreshNeeded$.next();
      })
    );
  }
  updateProduct(id: number, product: ProductModel){
    return this.http.put(`${this.apiUrl}/${id}`, product).pipe(
      tap(() => {
        this.refreshNeeded$.next();
      })
    )
  }
}
