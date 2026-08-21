import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { extraerMensajeError } from '../../../core/utils/http-error';

@Component({
  selector: 'umg-login',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    <div class="min-h-screen flex items-center justify-center p-4">
      <div class="w-full max-w-sm">
        <div class="flex flex-col items-center mb-8">
          <div class="h-14 w-14 rounded-2xl bg-accent-gradient flex items-center justify-center shadow-glow-violet mb-4">
            <lucide-icon name="flask-conical" [size]="26" class="text-white" />
          </div>
          <h1 class="font-display text-2xl text-white tracking-tight">UMG Labs</h1>
          <p class="text-sm text-muted mt-1">Reserva de laboratorios · Facultad de Ingeniería</p>
        </div>

        <form (ngSubmit)="enviar()" class="glass rounded-xl2 p-7 space-y-5">
          <div>
            <label class="block text-xs font-medium text-white/60 mb-1.5" for="correo">Correo institucional</label>
            <input
              id="correo"
              type="email"
              [(ngModel)]="correo"
              name="correo"
              autocomplete="username"
              class="w-full rounded-lg bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-cyan-400/60 outline-none transition"
              placeholder="ejemplo@umg.edu.gt"
            />
          </div>
          <div>
            <label class="block text-xs font-medium text-white/60 mb-1.5" for="contrasena">Contraseña</label>
            <input
              id="contrasena"
              type="password"
              [(ngModel)]="contrasena"
              name="contrasena"
              autocomplete="current-password"
              class="w-full rounded-lg bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-cyan-400/60 outline-none transition"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            [disabled]="cargando()"
            class="w-full rounded-lg bg-accent-gradient text-white text-sm font-semibold py-2.5 hover:brightness-110 transition disabled:opacity-60 shadow-glow-violet"
          >
            {{ cargando() ? 'Ingresando…' : 'Ingresar' }}
          </button>
        </form>

        <p class="text-center text-xs text-muted mt-6">
          Sistema interno · Universidad Mariano Gálvez de Guatemala
        </p>
      </div>
    </div>
  `,
})
export class LoginComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  correo = '';
  contrasena = '';
  readonly cargando = signal(false);

  ngOnInit(): void {
    if (this.auth.estaAutenticado()) {
      this.redirigirSegunRol();
    }
  }

  async enviar(): Promise<void> {
    if (!this.correo.trim() || !this.contrasena) {
      this.toast.error('Ingresa tu correo y contraseña.');
      return;
    }

    this.cargando.set(true);
    try {
      await this.auth.iniciarSesion(this.correo.trim(), this.contrasena);
      this.redirigirSegunRol();
    } catch (err) {
      this.toast.error(extraerMensajeError(err, 'No se pudo iniciar sesión.'));
    } finally {
      this.cargando.set(false);
    }
  }

  private redirigirSegunRol(): void {
    this.router.navigate([this.auth.esAdmin() ? '/admin/reservas' : '/docente/nueva-reserva']);
  }
}
