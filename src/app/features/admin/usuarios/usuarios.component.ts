import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { Usuario } from '../../../core/models';
import { UsuariosService } from '../../../core/services/usuarios.service';
import { ToastService } from '../../../core/services/toast.service';
import { extraerMensajeError } from '../../../core/utils/http-error';
import { formatearFechaHora } from '../../../core/utils/horario';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { ResetearContrasenaModalComponent } from './resetear-contrasena-modal.component';
import { UsuarioFormModalComponent } from './usuario-form-modal.component';

@Component({
  selector: 'umg-usuarios',
  standalone: true,
  imports: [
    CommonModule,
    ConfirmDialogComponent,
    EmptyStateComponent,
    UsuarioFormModalComponent,
    ResetearContrasenaModalComponent,
  ],
  template: `
    <div>
      <div class="flex items-center justify-between mb-6">
        <div>
          <h1 class="font-display text-2xl text-white mb-1">Usuarios</h1>
          <p class="text-sm text-muted">Docentes y administradores con acceso al sistema.</p>
        </div>
        <button
          type="button"
          (click)="modalCrear.set(true)"
          class="rounded-lg bg-accent-gradient text-white text-sm font-semibold px-4 py-2.5 hover:brightness-110 transition shadow-glow-violet shrink-0"
        >
          + Nuevo usuario
        </button>
      </div>

      @if (cargando()) {
        <p class="text-sm text-muted">Cargando…</p>
      } @else if (usuarios().length === 0) {
        <umg-empty-state mensaje="No hay usuarios registrados." />
      } @else {
        <div class="glass rounded-xl2 overflow-hidden overflow-x-auto">
          <table class="w-full text-sm">
            <thead class="text-white/50 text-xs uppercase tracking-wide border-b border-white/10">
              <tr>
                <th class="text-left font-medium px-4 py-3">Nombre</th>
                <th class="text-left font-medium px-4 py-3">Correo</th>
                <th class="text-left font-medium px-4 py-3">Rol</th>
                <th class="text-left font-medium px-4 py-3">Último acceso</th>
                <th class="text-left font-medium px-4 py-3">Estado</th>
                <th class="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody class="divide-y divide-white/8">
              @for (u of usuarios(); track u.UMG_ID) {
                <tr>
                  <td class="px-4 py-3 font-medium text-white">{{ u.UMG_Nombre }} {{ u.UMG_Apellido }}</td>
                  <td class="px-4 py-3 text-white/70">{{ u.UMG_Usuario }}</td>
                  <td class="px-4 py-3 text-white/70">{{ u.UMG_Rol_Nombre }}</td>
                  <td class="px-4 py-3 text-white/50 text-xs">
                    {{ u.UMG_Ultimo_Acceso ? formatearFechaHora(u.UMG_Ultimo_Acceso) : '—' }}
                  </td>
                  <td class="px-4 py-3">
                    <span
                      class="inline-flex px-2.5 py-1 rounded-full text-xs font-medium"
                      [class]="u.UMG_Estado === 1 ? 'bg-emerald-500/20 text-emerald-200' : 'bg-white/10 text-white/50'"
                    >
                      {{ u.UMG_Estado === 1 ? 'Activo' : 'Inactivo' }}
                    </span>
                  </td>
                  <td class="px-4 py-3 text-right whitespace-nowrap">
                    <button type="button" (click)="porResetear.set(u)" class="text-cyan-300 hover:text-cyan-200 text-xs font-medium mr-3">
                      Resetear
                    </button>
                    @if (u.UMG_Estado === 1) {
                      <button type="button" (click)="porInactivar.set(u)" class="text-rose-300 hover:text-rose-200 text-xs font-medium">
                        Inactivar
                      </button>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    @if (modalCrear()) {
      <umg-usuario-form-modal (cerrar)="modalCrear.set(false)" (exito)="modalCrear.set(false); cargar()" />
    }

    @if (porResetear(); as usuario) {
      <umg-resetear-contrasena-modal
        [usuario]="usuario"
        (cerrar)="porResetear.set(null)"
        (exito)="porResetear.set(null); cargar()"
      />
    }

    @if (porInactivar(); as usuario) {
      <umg-confirm-dialog
        titulo="Inactivar usuario"
        [mensaje]="'¿Confirmas inactivar a ' + usuario.UMG_Nombre + ' ' + usuario.UMG_Apellido + '? No podrá iniciar sesión.'"
        textoConfirmar="Sí, inactivar"
        textoCancelar="Volver"
        tono="peligro"
        [cargando]="inactivando()"
        (cancelar)="porInactivar.set(null)"
        (confirmar)="confirmarInactivar()"
      />
    }
  `,
})
export class UsuariosComponent implements OnInit {
  private readonly usuariosService = inject(UsuariosService);
  private readonly toast = inject(ToastService);

  readonly usuarios = signal<Usuario[]>([]);
  readonly cargando = signal(true);
  readonly modalCrear = signal(false);
  readonly porResetear = signal<Usuario | null>(null);
  readonly porInactivar = signal<Usuario | null>(null);
  readonly inactivando = signal(false);

  formatearFechaHora = formatearFechaHora;

  async ngOnInit(): Promise<void> {
    await this.cargar();
  }

  async cargar(): Promise<void> {
    this.cargando.set(true);
    try {
      this.usuarios.set(await this.usuariosService.listar());
    } catch {
      this.toast.error('No se pudieron cargar los usuarios.');
    } finally {
      this.cargando.set(false);
    }
  }

  async confirmarInactivar(): Promise<void> {
    const usuario = this.porInactivar();
    if (!usuario) return;

    this.inactivando.set(true);
    try {
      await this.usuariosService.inactivar(usuario.UMG_ID);
      this.toast.success('Usuario inactivado.');
      this.porInactivar.set(null);
      await this.cargar();
    } catch (err) {
      this.toast.error(extraerMensajeError(err, 'No se pudo inactivar el usuario.'));
    } finally {
      this.inactivando.set(false);
    }
  }
}
