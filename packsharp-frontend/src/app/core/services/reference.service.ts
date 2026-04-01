import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ReferenceItem } from '../models/product.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ReferenceService {
  constructor(private http: HttpClient) {}

  getCategories(): Observable<ReferenceItem[]> {
    return this.http.get<ReferenceItem[]>(`${environment.apiUrl}/categories`);
  }

  getGenres(): Observable<ReferenceItem[]> {
    return this.http.get<ReferenceItem[]>(`${environment.apiUrl}/genres`);
  }
}
