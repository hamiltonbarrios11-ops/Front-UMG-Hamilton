import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ROLES } from '../../../core/constants/constants';
import { UsuariosService } from '../../../core/services/usuarios.service';
import { ToastService } from '../../../core/services/toast.service';
import { extraerMensajeError } from '../../../core/utils/http-error';
import { ModalBaseComponent } from '../../../shared/components/modal-base/modal-base.component';

@Component({
  selector: 'umg-usuario-form-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalBaseComponent],
  template: `
    <umg-modal-base titulo="Nuevo usuario" (cerrar)="cerrar.emit()">
      <form (ngSubmit)="guardar()" class="space-y-4">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-medium text-white/60 mb-1.5">Nombre</label>
            <input
              type="text"
              [(ngModel)]="nombre"
              name="nombre"
              class="w-full rounded-lg bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400/60 transition"
            />
          </div>
          <div>
            <label class="block text-xs font-medium text-white/60 mb-1.5">Apellido</label>
            <input
              type="text"
              [(ngModel)]="apellido"
              name="apellido"
              class="w-full rounded-lg bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400/60 transition"
            />
          </div>
        </div>

        <div>
          <label class="block text-xs font-medium text-white/60 mb-1.5">Correo institucional</label>
          <input
            type="email"
            [(ngModel)]="correo"
            name="correo"
            placeholder="ejemplo@umg.edu.gt"
            class="w-full rounded-lg bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 outline-none focus:border-cyan-400/60 transition"
          />
        </div>

        <div>
          <label class="block text-xs font-medium text-white/60 mb-1.5">Contraseña temporal</label>
          <input
            type="text"
            [(ngModel)]="contrasena"
            name="contrasena"
            placeholder="Mínimo 6 caracteres"
            class="w-full rounded-lg bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 outline-none focus:border-cyan-400/60 transition"
          />
        </div>

        <div>
          <label class="block text-xs font-medium text-white/60 mb-1.5">Rol</label>
          <select
            [(ngModel)]="rolId"
            name="rolId"
            class="w-full rounded-lg bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400/60 transition"
          >
            @for (rol of roles; track rol.id) {
              <option [ngValue]="rol.id">{{ rol.nombre }}</option>
            }
          </select>
        </div>

        <div class="flex justify-end gap-3 pt-2">
          <button type="button" (click)="cerrar.emit()" class="px-4 py-2 rounded-lg text-sm font-medium text-white/70 hover:text-white transition">
            Cancelar
          </button>
          <button
            type="submit"
            [disabled]="guardando()"
            class="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-accent-gradient hover:brightness-110 transition disabled:opacity-60"
          >
            {{ guardando() ? 'Creando…' : 'Crear usuario' }}
          </button>
        </div>
      </form>
    </umg-modal-base>
  `,
})
export class UsuarioFormModalComponent {
  @Output() cerrar = new EventEmitter<void>();
  @Output() exito = new EventEmitter<void>();

  private readonly usuariosService = inject(UsuariosService);
  private readonly toast = inject(ToastService);

  readonly roles = ROLES;
  readonly guardando = signal(false);

  nombre = '';
  apellido = '';
  correo = '';
  contrasena = '';
  rolId: number = ROLES[1].id;

  async guardar(): Promise<void> {
    if (!this.nombre.trim() || !this.apellido.trim() || !this.correo.trim()) {
      this.toast.error('Completa nombre, apellido y correo.');
      return;
    }
    if (!this.contrasena || this.contrasena.length < 6) {
      this.toast.error('La contraseña temporal debe tener al menos 6 caracteres.');
      return;
    }

    this.guardando.set(true);
    try {
      await this.usuariosService.crear({
        UMG_Usuario: this.correo.trim(),
        UMG_Contrasena: this.contrasena,
        UMG_Nombre: this.nombre.trim(),
        UMG_Apellido: this.apellido.trim(),
        UMG_Rol_ID: this.rolId,
      });
      this.toast.success('Usuario creado correctamente.');
      this.exito.emit();
    } catch (err) {
      this.toast.error(extraerMensajeError(err, 'No se pudo crear el usuario.'));
    } finally {
      this.guardando.set(false);
    }
  }
}
