import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Lab, Reserva } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { LabsService } from '../../../core/services/labs.service';
import { ReservasService } from '../../../core/services/reservas.service';
import { ToastService } from '../../../core/services/toast.service';
import { extraerMensajeError } from '../../../core/utils/http-error';
import { HORA_HABIL_FIN, HORA_HABIL_INICIO } from '../../../core/constants/constants';
import { ModalBaseComponent } from '../../../shared/components/modal-base/modal-base.component';

/**
 * Edición de una reserva existente — visible solo para Admin (el backend
 * técnicamente también lo permite al docente dueño, pero el front lo
 * restringe intencionalmente al panel de administración).
 */
@Component({
  selector: 'umg-reserva-form-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalBaseComponent],
  template: `
    <umg-modal-base titulo="Editar reserva" [subtitulo]="reserva.UMG_Docente_Nombre" (cerrar)="cerrar.emit()">
      <form (ngSubmit)="guardar()" class="space-y-4">
        <div>
          <label class="block text-xs font-medium text-white/60 mb-1.5">Laboratorio</label>
          <select
            [(ngModel)]="labId"
            name="labId"
            class="w-full rounded-lg bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400/60 transition"
          >
            @for (lab of labs(); track lab.UMG_ID) {
              <option [ngValue]="lab.UMG_ID">{{ lab.UMG_Nombre }}</option>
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
            class="w-full rounded-lg bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400/60 transition resize-none"
          ></textarea>
        </div>

        <div class="flex justify-end gap-3 pt-2">
          <button
            type="button"
            (click)="cerrar.emit()"
            class="px-4 py-2 rounded-lg text-sm font-medium text-white/70 hover:text-white transition"
          >
            Cancelar
          </button>
          <button
            type="submit"
            [disabled]="guardando()"
            class="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-accent-gradient hover:brightness-110 transition disabled:opacity-60"
          >
            {{ guardando() ? 'Guardando…' : 'Guardar cambios' }}
          </button>
        </div>
      </form>
    </umg-modal-base>
  `,
})
export class ReservaFormModalComponent implements OnInit {
  @Input({ required: true }) reserva!: Reserva;
  @Output() cerrar = new EventEmitter<void>();
  @Output() exito = new EventEmitter<void>();

  private readonly labsService = inject(LabsService);
  private readonly reservasService = inject(ReservasService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly labs = signal<Lab[]>([]);
  readonly guardando = signal(false);
  readonly horaHabilInicio = HORA_HABIL_INICIO;
  readonly horaHabilFin = HORA_HABIL_FIN;

  labId!: number;
  fecha!: string;
  horaInicio!: string;
  horaFin!: string;
  motivo = '';

  async ngOnInit(): Promise<void> {
    this.labId = this.reserva.UMG_Lab_ID;
    this.fecha = this.reserva.UMG_Fecha_Reserva;
    this.horaInicio = this.reserva.UMG_Hora_Inicio.slice(0, 5);
    this.horaFin = this.reserva.UMG_Hora_Fin.slice(0, 5);
    this.motivo = this.reserva.UMG_Motivo;

    try {
      this.labs.set(await this.labsService.listar());
    } catch {
      this.toast.error('No se pudieron cargar los laboratorios.');
    }
  }

  async guardar(): Promise<void> {
    const admin = this.auth.usuario();
    if (!admin) return;

    if (!this.motivo.trim()) {
      this.toast.error('El motivo es obligatorio.');
      return;
    }
    if (this.horaInicio >= this.horaFin) {
      this.toast.error('La hora de fin debe ser posterior a la hora de inicio.');
      return;
    }

    this.guardando.set(true);
    try {
      await this.reservasService.modificar(this.reserva.UMG_ID, {
        UMG_User_ID: this.reserva.UMG_User_ID,
        UMG_Lab_ID: this.labId,
        UMG_Fecha_Reserva: this.fecha,
        UMG_Hora_Inicio: this.horaInicio + ':00',
        UMG_Hora_Fin: this.horaFin + ':00',
        UMG_Solicitante_ID: admin.UMG_ID,
        UMG_Motivo: this.motivo.trim(),
      });
      this.toast.success('Reserva actualizada.');
      this.exito.emit();
    } catch (err) {
      this.toast.error(extraerMensajeError(err, 'No se pudo actualizar la reserva.'));
    } finally {
      this.guardando.set(false);
    }
  }
}
