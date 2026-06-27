import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Service } from '../../models/service.model';

@Injectable({
  providedIn: 'root'
})
export class ServicioService {

  constructor(private http: HttpClient) { }

  list(): Observable<Service[]> {
    return this.http.get<Service[]>(`${environment.url_ms_cinema}/servicios`);
  }

  view(id: number): Observable<Service> {
    return this.http.get<Service>(`${environment.url_ms_cinema}/servicios/${id}`);
  }

  create(newService: Service): Observable<Service> {
    return this.http.post<Service>(`${environment.url_ms_cinema}/servicios`, newService);
  }

  update(theService: Service): Observable<Service> {
    return this.http.put<Service>(`${environment.url_ms_cinema}/servicios/${theService.id}`, theService);
  }

  delete(id: number) {
    return this.http.delete<Service>(`${environment.url_ms_cinema}/servicios/${id}`);
  }
}