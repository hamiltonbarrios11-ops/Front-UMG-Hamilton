import { HttpClient } from '@angular/common/http';
import { Injectable, computed, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ROL_ADMIN_ID, STORAGE_KEY } from '../constants/constants';
import { SesionUsuario } from '../models';

function leerUsuarioGuardado(): SesionUsuario | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SesionUsuario) : null;
  } catch {
    return null;
  }
}

/**
 * El backend no emite token ni sesión real: el login solo valida
 * credenciales y devuelve los datos del usuario. Este servicio guarda esos
 * datos en sessionStorage y los reenvía como identidad del "solicitante" en
 * cada endpoint que lo exige (cancelar, modificar, bitácora) — la misma
 * pseudo-autenticación por convención que ya usa el backend.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly baseUrl = environment.apiUrl;
  private readonly usuarioSignal = signal<SesionUsuario | null>(leerUsuarioGuardado());

  readonly usuario = this.usuarioSignal.asReadonly();
  readonly estaAutenticado = computed(() => this.usuarioSignal() !== null);
  readonly esAdmin = computed(() => this.usuarioSignal()?.UMG_Rol_ID === ROL_ADMIN_ID);

  constructor(private readonly http: HttpClient) {}

  async iniciarSesion(correo: string, contrasena: string): Promise<SesionUsuario> {
    const datos = await firstValueFrom(
      this.http.post<SesionUsuario>(`${this.baseUrl}/auth/login/`, {
        UMG_Usuario: correo,
        UMG_Contrasena: contrasena,
      })
    );
    this.guardarSesion(datos);
    return datos;
  }

  async cambiarContrasena(nuevaContrasena: string): Promise<void> {
    const usuario = this.usuarioSignal();
    if (!usuario) throw new Error('No hay una sesión activa.');

    await firstValueFrom(
      this.http.post(`${this.baseUrl}/auth/cambiar-contrasena/`, {
        UMG_ID: usuario.UMG_ID,
        NuevaContrasena: nuevaContrasena,
      })
    );

    this.actualizarUsuario({ RequiereCambioContrasena: false });
  }

  actualizarUsuario(parcial: Partial<SesionUsuario>): void {
    const actual = this.usuarioSignal();
    if (!actual) return;
    const nuevo = { ...actual, ...parcial };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(nuevo));
    this.usuarioSignal.set(nuevo);
  }

  cerrarSesion(): void {
    sessionStorage.removeItem(STORAGE_KEY);
    this.usuarioSignal.set(null);
  }

  private guardarSesion(datos: SesionUsuario): void {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(datos));
    this.usuarioSignal.set(datos);
  }
}
