import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Lab } from '../../../core/models';
import { LabsService } from '../../../core/services/labs.service';
import { ToastService } from '../../../core/services/toast.service';
import { extraerMensajeError } from '../../../core/utils/http-error';
import { ModalBaseComponent } from '../../../shared/components/modal-base/modal-base.component';

@Component({
  selector: 'umg-lab-form-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalBaseComponent],
  template: `
    <umg-modal-base [titulo]="lab ? 'Editar laboratorio' : 'Nuevo laboratorio'" (cerrar)="cerrar.emit()">
      <form (ngSubmit)="guardar()" class="space-y-4">
        <div>
          <label class="block text-xs font-medium text-white/60 mb-1.5">Nombre</label>
          <input
            type="text"
            [(ngModel)]="nombre"
            name="nombre"
            placeholder="Ej. Laboratorio de Redes A-201"
            class="w-full rounded-lg bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 outline-none focus:border-cyan-400/60 transition"
          />
        </div>

        @if (lab) {
          <div>
            <label class="block text-xs font-medium text-white/60 mb-1.5">Estado</label>
            <select
              [(ngModel)]="estado"
              name="estado"
              class="w-full rounded-lg bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400/60 transition"
            >
              <option [ngValue]="1">Activo</option>
              <option [ngValue]="0">Inactivo</option>
            </select>
          </div>
        }

        <div class="flex justify-end gap-3 pt-2">
          <button type="button" (click)="cerrar.emit()" class="px-4 py-2 rounded-lg text-sm font-medium text-white/70 hover:text-white transition">
            Cancelar
          </button>
          <button
            type="submit"
            [disabled]="guardando()"
            class="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-accent-gradient hover:brightness-110 transition disabled:opacity-60"
          >
            {{ guardando() ? 'Guardando…' : lab ? 'Guardar cambios' : 'Crear laboratorio' }}
          </button>
        </div>
      </form>
    </umg-modal-base>
  `,
})
export class LabFormModalComponent implements OnInit {
  @Input() lab: Lab | null = null;
  @Output() cerrar = new EventEmitter<void>();
  @Output() exito = new EventEmitter<void>();

  private readonly labsService = inject(LabsService);
  private readonly toast = inject(ToastService);

  readonly guardando = signal(false);
  nombre = '';
  estado = 1;

  ngOnInit(): void {
    if (this.lab) {
      this.nombre = this.lab.UMG_Nombre;
      this.estado = this.lab.UMG_Estado;
    }
  }

  async guardar(): Promise<void> {
    if (!this.nombre.trim()) {
      this.toast.error('El nombre del laboratorio es obligatorio.');
      return;
    }

    this.guardando.set(true);
    try {
      if (this.lab) {
        await this.labsService.actualizar(this.lab.UMG_ID, { UMG_Nombre: this.nombre.trim(), UMG_Estado: this.estado });
        this.toast.success('Laboratorio actualizado.');
      } else {
        await this.labsService.crear({ UMG_Nombre: this.nombre.trim() });
        this.toast.success('Laboratorio creado.');
      }
      this.exito.emit();
    } catch (err) {
      this.toast.error(extraerMensajeError(err, 'No se pudo guardar el laboratorio.'));
    } finally {
      this.guardando.set(false);
    }
  }
}
