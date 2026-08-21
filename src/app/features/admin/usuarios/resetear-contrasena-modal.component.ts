import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Usuario } from '../../../core/models';
import { UsuariosService } from '../../../core/services/usuarios.service';
import { ToastService } from '../../../core/services/toast.service';
import { extraerMensajeError } from '../../../core/utils/http-error';
import { ModalBaseComponent } from '../../../shared/components/modal-base/modal-base.component';

@Component({
  selector: 'umg-resetear-contrasena-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalBaseComponent],
  template: `
    <umg-modal-base
      titulo="Resetear contraseña"
      [subtitulo]="usuario.UMG_Nombre + ' ' + usuario.UMG_Apellido"
      (cerrar)="cerrar.emit()"
    >
      <form (ngSubmit)="guardar()" class="space-y-4">
        <div>
          <label class="block text-xs font-medium text-white/60 mb-1.5">Contraseña temporal</label>
          <input
            type="text"
            [(ngModel)]="temporal"
            name="temporal"
            placeholder="Mínimo 6 caracteres"
            class="w-full rounded-lg bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 outline-none focus:border-cyan-400/60 transition"
          />
          <p class="text-xs text-muted mt-2">
            El usuario deberá cambiarla obligatoriamente en su próximo ingreso.
          </p>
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
            {{ guardando() ? 'Guardando…' : 'Resetear' }}
          </button>
        </div>
      </form>
    </umg-modal-base>
  `,
})
export class ResetearContrasenaModalComponent {
  @Input({ required: true }) usuario!: Usuario;
  @Output() cerrar = new EventEmitter<void>();
  @Output() exito = new EventEmitter<void>();

  private readonly usuariosService = inject(UsuariosService);
  private readonly toast = inject(ToastService);

  readonly guardando = signal(false);
  temporal = '';

  async guardar(): Promise<void> {
    if (!this.temporal || this.temporal.length < 6) {
      this.toast.error('La contraseña temporal debe tener al menos 6 caracteres.');
      return;
    }

    this.guardando.set(true);
    try {
      await this.usuariosService.resetearContrasena(this.usuario.UMG_ID, this.temporal);
      this.toast.success('Contraseña reseteada correctamente.');
      this.exito.emit();
    } catch (err) {
      this.toast.error(extraerMensajeError(err, 'No se pudo resetear la contraseña.'));
    } finally {
      this.guardando.set(false);
    }
  }
}
