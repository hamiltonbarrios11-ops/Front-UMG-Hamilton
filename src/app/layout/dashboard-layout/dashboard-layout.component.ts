import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { AuthService } from '../../core/services/auth.service';
import { CambiarContrasenaModalComponent } from '../../features/auth/cambiar-contrasena-modal/cambiar-contrasena-modal.component';

interface Enlace {
  to: string;
  label: string;
  icono: string;
}

const ENLACES_DOCENTE: Enlace[] = [
  { to: '/docente/nueva-reserva', label: 'Nueva reserva', icono: 'calendar-plus' },
  { to: '/docente/mis-reservas', label: 'Mis reservas', icono: 'list-checks' },
];

const ENLACES_ADMIN: Enlace[] = [
  { to: '/admin/reservas', label: 'Reservas', icono: 'calendar-days' },
  { to: '/admin/usuarios', label: 'Usuarios', icono: 'users' },
  { to: '/admin/laboratorios', label: 'Laboratorios', icono: 'building-2' },
  { to: '/admin/bloqueos', label: 'Bloqueos', icono: 'lock' },
  { to: '/admin/bitacora', label: 'Bitácora', icono: 'history' },
];

@Component({
  selector: 'umg-dashboard-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LucideAngularModule, CambiarContrasenaModalComponent],
  template: `
    <div class="min-h-screen flex flex-col lg:flex-row gap-4 p-4">
      <!-- Sidebar: panel de vidrio flotante -->
      <aside class="glass rounded-xl2 lg:w-64 shrink-0 flex flex-col lg:h-[calc(100vh-2rem)] lg:sticky lg:top-4">
        <div class="flex items-center gap-2.5 px-5 py-5 border-b border-white/10">
          <div class="h-9 w-9 rounded-xl bg-accent-gradient flex items-center justify-center shadow-glow-violet shrink-0">
            <lucide-icon name="flask-conical" [size]="18" class="text-white" />
          </div>
          <span class="font-display text-base tracking-tight text-white">UMG Labs</span>
        </div>

        <nav class="flex-1 px-3 py-4 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
          @for (enlace of enlaces(); track enlace.to) {
            <a
              [routerLink]="enlace.to"
              routerLinkActive="bg-white/12 text-white shadow-glow-violet"
              class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/60 hover:text-white hover:bg-white/8 transition whitespace-nowrap shrink-0"
            >
              <lucide-icon [name]="enlace.icono" [size]="17" />
              {{ enlace.label }}
            </a>
          }
        </nav>

        <div class="px-3 pb-4 pt-2 border-t border-white/10 space-y-1">
          <button
            type="button"
            (click)="mostrarCambioContrasena.set(true)"
            class="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/50 hover:text-white hover:bg-white/8 transition"
          >
            <lucide-icon name="key-round" [size]="17" />
            Cambiar contraseña
          </button>
          <button
            type="button"
            (click)="salir()"
            class="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-rose-300/80 hover:text-rose-200 hover:bg-rose-500/10 transition"
          >
            <lucide-icon name="log-out" [size]="17" />
            Cerrar sesión
          </button>
        </div>
      </aside>

      <!-- Topbar + contenido -->
      <div class="flex-1 min-w-0 flex flex-col gap-4">
        <header class="glass rounded-xl2 px-5 py-4 flex items-center justify-between">
          <div>
            <p class="text-sm font-semibold text-white">
              {{ usuario()?.UMG_Nombre }} {{ usuario()?.UMG_Apellido }}
            </p>
            <p class="text-xs text-muted">{{ usuario()?.UMG_Rol_Nombre }}</p>
          </div>
          <span class="hidden sm:inline-flex items-center gap-1.5 text-xs text-muted px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
            <span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
            Sesión activa
          </span>
        </header>

        <main class="glass rounded-xl2 p-5 sm:p-7 flex-1">
          <router-outlet />
        </main>
      </div>
    </div>

    @if (mostrarCambioContrasena()) {
      <umg-cambiar-contrasena-modal (cerrar)="mostrarCambioContrasena.set(false)" (exito)="mostrarCambioContrasena.set(false)" />
    }

    @if (auth.usuario()?.RequiereCambioContrasena) {
      <umg-cambiar-contrasena-modal [obligatorio]="true" (exito)="auth.actualizarUsuario({ RequiereCambioContrasena: false })" />
    }
  `,
})
export class DashboardLayoutComponent {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly usuario = this.auth.usuario;
  readonly mostrarCambioContrasena = signal(false);

  enlaces(): Enlace[] {
    return this.auth.esAdmin() ? ENLACES_ADMIN : ENLACES_DOCENTE;
  }

  salir(): void {
    this.auth.cerrarSesion();
    this.router.navigate(['/']);
  }
}
