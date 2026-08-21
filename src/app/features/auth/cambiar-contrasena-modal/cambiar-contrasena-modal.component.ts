import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { extraerMensajeError } from '../../../core/utils/http-error';
import { ModalBaseComponent } from '../../../shared/components/modal-base/modal-base.component';

/**
 * Se muestra de forma obligatoria en el primer ingreso de cada usuario
 * (RequiereCambioContrasena === true) y también se puede abrir de forma
 * voluntaria desde el topbar del dashboard.
 */
@Component({
  selector: 'umg-cambiar-contrasena-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalBaseComponent],
  template: `
    <umg-modal-base
      [titulo]="obligatorio ? 'Actualiza tu contraseña' : 'Cambiar contraseña'"
      [subtitulo]="obligatorio ? 'Es tu primer ingreso: define una contraseña nueva para continuar.' : ''"
      (cerrar)="intentarCerrar()"
    >
      <form (ngSubmit)="enviar()" class="space-y-4">
        <div>
          <label class="block text-xs font-medium text-white/60 mb-1.5" for="nueva">Nueva contraseña</label>
          <input
            id="nueva"
            type="password"
            [(ngModel)]="nueva"
            name="nueva"
            autocomplete="new-password"
            class="w-full rounded-lg bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-cyan-400/60 outline-none transition"
            placeholder="Mínimo 6 caracteres"
          />
        </div>
        <div>
          <label class="block text-xs font-medium text-white/60 mb-1.5" for="confirmar">Confirmar contraseña</label>
          <input
            id="confirmar"
            type="password"
            [(ngModel)]="confirmar"
            name="confirmar"
            autocomplete="new-password"
            class="w-full rounded-lg bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-cyan-400/60 outline-none transition"
          />
        </div>

        <div class="flex justify-end gap-3 pt-2">
          @if (!obligatorio) {
            <button
              type="button"
              (click)="intentarCerrar()"
              class="px-4 py-2 rounded-lg text-sm font-medium text-white/70 hover:text-white transition"
            >
              Cancelar
            </button>
          }
          <button
            type="submit"
            [disabled]="cargando()"
            class="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-accent-gradient hover:brightness-110 transition disabled:opacity-60"
          >
            {{ cargando() ? 'Guardando…' : 'Guardar contraseña' }}
          </button>
        </div>
      </form>
    </umg-modal-base>
  `,
})
export class CambiarContrasenaModalComponent {
  @Input() obligatorio = false;
  @Output() exito = new EventEmitter<void>();
  @Output() cerrar = new EventEmitter<void>();

  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  nueva = '';
  confirmar = '';
  readonly cargando = signal(false);

  intentarCerrar(): void {
    if (this.obligatorio) return;
    this.cerrar.emit();
  }

  async enviar(): Promise<void> {
    if (!this.nueva || this.nueva.length < 6) {
      this.toast.error('La nueva contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (this.nueva !== this.confirmar) {
      this.toast.error('Las contraseñas no coinciden.');
      return;
    }

    this.cargando.set(true);
    try {
      await this.auth.cambiarContrasena(this.nueva);
      this.toast.success('Contraseña actualizada correctamente.');
      this.exito.emit();
    } catch (err) {
      this.toast.error(extraerMensajeError(err, 'No se pudo actualizar la contraseña.'));
    } finally {
      this.cargando.set(false);
    }
  }
}
