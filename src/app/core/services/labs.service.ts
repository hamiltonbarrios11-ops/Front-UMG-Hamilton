import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ActualizarLabPayload, Lab, NuevoLabPayload } from '../models';

@Injectable({ providedIn: 'root' })
export class LabsService {
  private readonly baseUrl = `${environment.apiUrl}/labs`;

  constructor(private readonly http: HttpClient) {}

  listar(): Promise<Lab[]> {
    return firstValueFrom(this.http.get<Lab[]>(`${this.baseUrl}/`));
  }

  crear(payload: NuevoLabPayload): Promise<Lab> {
    return firstValueFrom(this.http.post<Lab>(`${this.baseUrl}/`, payload));
  }

  actualizar(id: number, payload: ActualizarLabPayload): Promise<Lab> {
    return firstValueFrom(this.http.put<Lab>(`${this.baseUrl}/${id}/`, payload));
  }

  disponibles(fecha: string, horaInicio: string, horaFin: string): Promise<Lab[]> {
    const params = new HttpParams()
      .set('fecha', fecha)
      .set('hora_inicio', horaInicio)
      .set('hora_fin', horaFin);
    return firstValueFrom(this.http.get<Lab[]>(`${this.baseUrl}/disponibles/`, { params }));
  }
}
