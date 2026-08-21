import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Lab, Condicion, Reserva } from '../../../core/models';
import { CondicionesService } from '../../../core/services/condiciones.service';
import { LabsService } from '../../../core/services/labs.service';
import { ReservasService } from '../../../core/services/reservas.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { extraerMensajeError } from '../../../core/utils/http-error';
import { formatearSlot, hoyISO } from '../../../core/utils/horario';
import { SLOT_MINUTOS } from '../../../core/constants/constants';
import { HorarioGridComponent, SeleccionHorario } from '../../../shared/components/horario-grid/horario-grid.component';

@Component({
  selector: 'umg-nueva-reserva',
  standalone: true,
  imports: [CommonModule, FormsModule, HorarioGridComponent],
  template: `
    <div>
      <h1 class="font-display text-2xl text-white mb-1">Nueva reserva</h1>
      <p class="text-sm text-muted mb-6">Elige un laboratorio, una fecha y el bloque de horario que necesitas.</p>

      <div class="grid lg:grid-cols-[1fr,1.3fr] gap-6">
        <div class="space-y-4">
          <div>
            <label class="block text-xs font-medium text-white/60 mb-1.5">Laboratorio</label>
            <select
              [(ngModel)]="labId"
              (ngModelChange)="cargarDisponibilidad()"
              class="w-full rounded-lg bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400/60 transition"
            >
              <option [ngValue]="null" disabled>Selecciona un laboratorio</option>
              @for (lab of labsActivos(); track lab.UMG_ID) {
                <option [ngValue]="lab.UMG_ID">{{ lab.UMG_Nombre }}</option>
              }
            </select>
          </div>

          <div>
            <label class="block text-xs font-medium text-white/60 mb-1.5">Fecha</label>
            <input
              type="date"
              [(ngModel)]="fecha"
              [min]="minFecha"
              (ngModelChange)="cargarDisponibilidad()"
              class="w-full rounded-lg bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400/60 transition [color-scheme:dark]"
            />
          </div>

          <div>
            <label class="block text-xs font-medium text-white/60 mb-1.5">Motivo de la reserva</label>
            <textarea
              [(ngModel)]="motivo"
              rows="3"
              class="w-full rounded-lg bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 outline-none focus:border-cyan-400/60 transition resize-none"
              placeholder="Ej. Práctica de laboratorio — Química Orgánica II"
            ></textarea>
          </div>

          @if (seleccion().inicioIdx !== null) {
            <div class="glass rounded-xl p-4 text-sm">
              <p class="text-white/60 text-xs mb-1">Bloque seleccionado</p>
              <p class="text-white font-mono font-medium">{{ horaInicioSeleccion() }} – {{ horaFinSeleccion() }}</p>
            </div>
          }

          <button
            type="button"
            (click)="reservar()"
            [disabled]="enviando() || !puedeReservar()"
            class="w-full rounded-lg bg-accent-gradient text-white text-sm font-semibold py-2.5 hover:brightness-110 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-glow-violet"
          >
            {{ enviando() ? 'Reservando…' : 'Confirmar reserva' }}
          </button>
        </div>

        <div>
          @if (!labId) {
            <div class="glass rounded-xl2 p-10 text-center h-full flex items-center justify-center">
              <p class="text-sm text-muted">Selecciona un laboratorio y una fecha para ver la disponibilidad.</p>
            </div>
          } @else if (cargandoGrilla()) {
            <p class="text-sm text-muted">Cargando disponibilidad…</p>
          } @else {
            <umg-horario-grid
              [reservas]="reservasDelDia()"
              [condiciones]="condicionesDelDia()"
              [seleccion]="seleccion()"
              (seleccionChange)="seleccion.set($event)"
            />
          }
        </div>
      </div>
    </div>
  `,
})
export class NuevaReservaComponent implements OnInit {
  private readonly labsService = inject(LabsService);
  private readonly reservasService = inject(ReservasService);
  private readonly condicionesService = inject(CondicionesService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly minFecha = hoyISO();

  readonly labs = signal<Lab[]>([]);
  readonly reservasDelDia = signal<Reserva[]>([]);
  readonly condicionesDelDia = signal<Condicion[]>([]);
  readonly cargandoGrilla = signal(false);
  readonly enviando = signal(false);
  readonly seleccion = signal<SeleccionHorario>({ inicioIdx: null, finIdx: null });

  labId: number | null = null;
  fecha = this.minFecha;
  motivo = '';

  labsActivos() {
    return this.labs().filter((l) => l.UMG_Estado === 1);
  }

  async ngOnInit(): Promise<void> {
    try {
      this.labs.set(await this.labsService.listar());
    } catch {
      this.toast.error('No se pudieron cargar los laboratorios.');
    }
  }

  async cargarDisponibilidad(): Promise<void> {
    this.seleccion.set({ inicioIdx: null, finIdx: null });
    if (!this.labId || !this.fecha) return;

    this.cargandoGrilla.set(true);
    try {
      const [reservas, condiciones] = await Promise.all([
        this.reservasService.listar({ labId: this.labId, fecha: this.fecha }),
        this.condicionesService.listar(),
      ]);
      this.reservasDelDia.set(reservas);
      this.condicionesDelDia.set(
        condiciones.filter((c) => c.UMG_Lab_ID === this.labId && c.UMG_Fecha === this.fecha)
      );
    } catch {
      this.toast.error('No se pudo cargar la disponibilidad de ese laboratorio.');
    } finally {
      this.cargandoGrilla.set(false);
    }
  }

  horaInicioSeleccion(): string {
    const { inicioIdx, finIdx } = this.seleccion();
    if (inicioIdx === null || finIdx === null) return '';
    return formatearSlot(Math.min(inicioIdx, finIdx), SLOT_MINUTOS);
  }

  horaFinSeleccion(): string {
    const { inicioIdx, finIdx } = this.seleccion();
    if (inicioIdx === null || finIdx === null) return '';
    return formatearSlot(Math.max(inicioIdx, finIdx) + 1, SLOT_MINUTOS);
  }

  puedeReservar(): boolean {
    return !!this.labId && !!this.fecha && !!this.motivo.trim() && this.seleccion().inicioIdx !== null;
  }

  async reservar(): Promise<void> {
    const usuario = this.auth.usuario();
    if (!usuario || !this.labId || this.seleccion().inicioIdx === null) return;

    this.enviando.set(true);
    try {
      await this.reservasService.crear({
        UMG_User_ID: usuario.UMG_ID,
        UMG_Lab_ID: this.labId,
        UMG_Fecha_Reserva: this.fecha,
        UMG_Hora_Inicio: this.horaInicioSeleccion() + ':00',
        UMG_Hora_Fin: this.horaFinSeleccion() + ':00',
        UMG_Motivo: this.motivo.trim(),
      });
      this.toast.success('Reserva registrada correctamente.');
      this.motivo = '';
      await this.cargarDisponibilidad();
    } catch (err) {
      this.toast.error(extraerMensajeError(err, 'No se pudo registrar la reserva.'));
    } finally {
      this.enviando.set(false);
    }
  }
}
