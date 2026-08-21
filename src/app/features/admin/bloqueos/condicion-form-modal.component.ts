import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TIPOS_CONDICION, HORA_HABIL_FIN, HORA_HABIL_INICIO } from '../../../core/constants/constants';
import { Condicion, Lab } from '../../../core/models';
import { CondicionesService } from '../../../core/services/condiciones.service';
import { ToastService } from '../../../core/services/toast.service';
import { extraerMensajeError } from '../../../core/utils/http-error';
import { ModalBaseComponent } from '../../../shared/components/modal-base/modal-base.component';

@Component({
  selector: 'umg-condicion-form-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalBaseComponent],
  template: `
    <umg-modal-base [titulo]="condicion ? 'Editar bloqueo' : 'Nuevo bloqueo'" (cerrar)="cerrar.emit()">
      <form (ngSubmit)="guardar()" class="space-y-4">
        <div>
          <label class="block text-xs font-medium text-white/60 mb-1.5">Laboratorio</label>
          <select
            [(ngModel)]="labId"
            name="labId"
            class="w-full rounded-lg bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400/60 transition"
          >
            @for (lab of labs; track lab.UMG_ID) {
              <option [ngValue]="lab.UMG_ID">{{ lab.UMG_Nombre }}</option>
            }
          </select>
        </div>

        <div>
          <label class="block text-xs font-medium text-white/60 mb-1.5">Tipo</label>
          <select
            [(ngModel)]="tipo"
            name="tipo"
            class="w-full rounded-lg bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400/60 transition"
          >
            @for (t of tipos; track t) {
              <option [ngValue]="t">{{ t }}</option>
            }
          </select>
        </div>

        <div>
          <label class="block text-xs font-medium text-white/60 mb-1.5">Fecha</label>
          <input
            type="date"
            [(ngModel)]="fecha"
            name="fecha"
            class="w-full rounded-lg bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400/60 transition [color-scheme:dark]"
          />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-medium text-white/60 mb-1.5">Hora inicio</label>
            <input
              type="time"
              [(ngModel)]="horaInicio"
              name="horaInicio"
              step="1800"
              [min]="horaHabilInicio"
              [max]="horaHabilFin"
              class="w-full rounded-lg bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400/60 transition [color-scheme:dark]"
            />
          </div>
          <div>
            <label class="block text-xs font-medium text-white/60 mb-1.5">Hora fin</label>
            <input
              type="time"
              [(ngModel)]="horaFin"
              name="horaFin"
              step="1800"
              [min]="horaHabilInicio"
              [max]="horaHabilFin"
              class="w-full rounded-lg bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400/60 transition [color-scheme:dark]"
            />
          </div>
        </div>

        <div>
          <label class="block text-xs font-medium text-white/60 mb-1.5">Motivo</label>
          <textarea
            [(ngModel)]="motivo"
            name="motivo"
            rows="3"
            placeholder="Ej. Mantenimiento preventivo de equipos"
            class="w-full rounded-lg bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 outline-none focus:border-cyan-400/60 transition resize-none"
          ></textarea>
        </div>

        @if (condicion) {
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
            {{ guardando() ? 'Guardando…' : condicion ? 'Guardar cambios' : 'Crear bloqueo' }}
          </button>
        </div>
      </form>
    </umg-modal-base>
  `,
})
export class CondicionFormModalComponent implements OnInit {
  @Input() condicion: Condicion | null = null;
  @Input({ required: true }) labs!: Lab[];
  @Output() cerrar = new EventEmitter<void>();
  @Output() exito = new EventEmitter<void>();

  private readonly condicionesService = inject(CondicionesService);
  private readonly toast = inject(ToastService);

  readonly guardando = signal(false);
  readonly tipos = TIPOS_CONDICION;
  readonly horaHabilInicio = HORA_HABIL_INICIO;
  readonly horaHabilFin = HORA_HABIL_FIN;

  labId!: number;
  tipo: string = TIPOS_CONDICION[0];
  fecha = '';
  horaInicio = HORA_HABIL_INICIO;
  horaFin = HORA_HABIL_FIN;
  motivo = '';
  estado = 1;

  ngOnInit(): void {
    if (this.condicion) {
      this.labId = this.condicion.UMG_Lab_ID;
      this.tipo = this.condicion.UMG_Tipo;
      this.fecha = this.condicion.UMG_Fecha;
      this.horaInicio = this.condicion.UMG_Hora_Inicio.slice(0, 5);
      this.horaFin = this.condicion.UMG_Hora_Fin.slice(0, 5);
      this.motivo = this.condicion.UMG_Motivo;
      this.estado = this.condicion.UMG_Estado;
    } else if (this.labs.length > 0) {
      this.labId = this.labs[0].UMG_ID;
    }
  }

  async guardar(): Promise<void> {
    if (!this.fecha || !this.motivo.trim()) {
      this.toast.error('Completa la fecha y el motivo del bloqueo.');
      return;
    }
    if (this.horaInicio >= this.horaFin) {
      this.toast.error('La hora de fin debe ser posterior a la hora de inicio.');
      return;
    }

    this.guardando.set(true);
    try {
      const payloadBase = {
        UMG_Lab_ID: this.labId,
        UMG_Fecha: this.fecha,
        UMG_Hora_Inicio: this.horaInicio + ':00',
        UMG_Hora_Fin: this.horaFin + ':00',
        UMG_Tipo: this.tipo,
        UMG_Motivo: this.motivo.trim(),
      };

      if (this.condicion) {
        await this.condicionesService.actualizar(this.condicion.UMG_ID, { ...payloadBase, UMG_Estado: this.estado });
        this.toast.success('Bloqueo actualizado.');
      } else {
        await this.condicionesService.crear(payloadBase);
        this.toast.success('Bloqueo creado.');
      }
      this.exito.emit();
    } catch (err) {
      this.toast.error(extraerMensajeError(err, 'No se pudo guardar el bloqueo.'));
    } finally {
      this.guardando.set(false);
    }
  }
}
