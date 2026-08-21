import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ActualizarCondicionPayload, Condicion, NuevaCondicionPayload } from '../models';

@Injectable({ providedIn: 'root' })
export class CondicionesService {
  private readonly baseUrl = `${environment.apiUrl}/condiciones`;

  constructor(private readonly http: HttpClient) {}

  listar(): Promise<Condicion[]> {
    return firstValueFrom(this.http.get<Condicion[]>(`${this.baseUrl}/`));
  }

  crear(payload: NuevaCondicionPayload): Promise<Condicion> {
    return firstValueFrom(this.http.post<Condicion>(`${this.baseUrl}/`, payload));
  }

  actualizar(id: number, payload: ActualizarCondicionPayload): Promise<Condicion> {
    return firstValueFrom(this.http.put<Condicion>(`${this.baseUrl}/${id}/`, payload));
  }
}
