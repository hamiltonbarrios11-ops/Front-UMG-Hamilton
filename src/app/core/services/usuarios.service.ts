import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { NuevoUsuarioPayload, Usuario } from '../models';

@Injectable({ providedIn: 'root' })
export class UsuariosService {
  private readonly baseUrl = `${environment.apiUrl}/usuarios`;

  constructor(private readonly http: HttpClient) {}

  listar(): Promise<Usuario[]> {
    return firstValueFrom(this.http.get<Usuario[]>(`${this.baseUrl}/`));
  }

  crear(payload: NuevoUsuarioPayload): Promise<Usuario> {
    return firstValueFrom(this.http.post<Usuario>(`${this.baseUrl}/`, payload));
  }

  inactivar(id: number): Promise<Usuario> {
    return firstValueFrom(this.http.patch<Usuario>(`${this.baseUrl}/${id}/inactivar/`, {}));
  }

  resetearContrasena(id: number, contrasenaTemporal: string): Promise<Usuario> {
    return firstValueFrom(
      this.http.patch<Usuario>(`${this.baseUrl}/${id}/resetear-contrasena/`, {
        ContrasenaTemporal: contrasenaTemporal,
      })
    );
  }
}
