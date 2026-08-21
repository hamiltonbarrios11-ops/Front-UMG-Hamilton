import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { FiltrosReservas, ModificarReservaPayload, NuevaReservaPayload, Reserva } from '../models';

@Injectable({ providedIn: 'root' })
export class ReservasService {
  private readonly baseUrl = `${environment.apiUrl}/reservas`;

  constructor(private readonly http: HttpClient) {}

  listar(filtros: FiltrosReservas = {}): Promise<Reserva[]> {
    let params = new HttpParams();
    if (filtros.labId !== undefined && filtros.labId !== '') params = params.set('labId', filtros.labId);
    if (filtros.fecha) params = params.set('fecha', filtros.fecha);
    if (filtros.userId !== undefined && filtros.userId !== '') params = params.set('userId', filtros.userId);

    return firstValueFrom(this.http.get<Reserva[]>(`${this.baseUrl}/`, { params }));
  }

  obtenerDetalle(id: number): Promise<Reserva> {
    return firstValueFrom(this.http.get<Reserva>(`${this.baseUrl}/${id}/`));
  }

  crear(payload: NuevaReservaPayload): Promise<Reserva> {
    return firstValueFrom(this.http.post<Reserva>(`${this.baseUrl}/`, payload));
  }

  // El "solicitante" viaja en el body (UMG_Solicitante_ID), nunca como
  // header custom: el backend no lo tiene habilitado en CORS_ALLOW_HEADERS.
  cancelar(id: number, solicitanteId: number): Promise<Reserva> {
    return firstValueFrom(
      this.http.patch<Reserva>(`${this.baseUrl}/${id}/cancelar/`, {
        UMG_Solicitante_ID: solicitanteId,
      })
    );
  }

  modificar(id: number, payload: ModificarReservaPayload): Promise<Reserva> {
    return firstValueFrom(this.http.put<Reserva>(`${this.baseUrl}/${id}/modificar/`, payload));
  }
}
