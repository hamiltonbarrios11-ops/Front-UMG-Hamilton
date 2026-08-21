import { NgClass } from '@angular/common';
import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { Condicion, Reserva } from '../../../core/models';
import {
  DURACION_MAXIMA_MINUTOS,
  HORA_HABIL_FIN,
  HORA_HABIL_INICIO,
  SLOT_MINUTOS,
} from '../../../core/constants/constants';
import { ToastService } from '../../../core/services/toast.service';
import { formatearSlot, minutosDesdeHora } from '../../../core/utils/horario';

export interface SeleccionHorario {
  inicioIdx: number | null;
  finIdx: number | null;
}

interface EstadoSlot {
  estado: 'fuera' | 'ocupado' | 'disponible';
  motivo: string | null;
}

const TOTAL_SLOTS = (24 * 60) / SLOT_MINUTOS; // 48 franjas: 00:00 a 23:30
const MAX_SLOTS_SELECCION = DURACION_MAXIMA_MINUTOS / SLOT_MINUTOS;

/**
 * Grilla visual de franjas de 30 min — la pieza central de la experiencia
 * de reserva. Cada celda es un panel de vidrio individual: transparente
 * (disponible), con brillo cálido (ocupado) o iluminado con el degradado
 * de acento (seleccionado), como si el docente estuviera "encendiendo"
 * el tramo de laboratorio que quiere reservar.
 */
@Component({
  selector: 'umg-horario-grid',
  standalone: true,
  imports: [NgClass],
  template: `
    <div>
      <div class="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-1.5">
        @for (slot of estadoSlots(); track $index) {
          <button
            type="button"
            [disabled]="deshabilitado || slot.estado !== 'disponible'"
            (click)="manejarClic($index)"
            [title]="slot.motivo ?? etiquetaSlot($index)"
            class="relative rounded-lg py-2 text-[11px] font-mono transition disabled:cursor-not-allowed"
            [ngClass]="claseSlot($index, slot)"
          >
            {{ etiquetaSlot($index) }}
          </button>
        }
      </div>

      <div class="flex flex-wrap items-center gap-4 mt-4 text-xs text-muted">
        <span class="flex items-center gap-1.5"><i class="h-2.5 w-2.5 rounded-sm bg-white/10 border border-white/15 inline-block"></i> Disponible</span>
        <span class="flex items-center gap-1.5"><i class="h-2.5 w-2.5 rounded-sm bg-rose-500/40 inline-block"></i> Ocupado</span>
        <span class="flex items-center gap-1.5"><i class="h-2.5 w-2.5 rounded-sm bg-white/5 inline-block"></i> Fuera de horario</span>
        <span class="flex items-center gap-1.5"><i class="h-2.5 w-2.5 rounded-sm bg-accent-gradient inline-block"></i> Tu selección</span>
      </div>
    </div>
  `,
})
export class HorarioGridComponent {
  @Input() reservas: Reserva[] = [];
  @Input() condiciones: Condicion[] = [];
  @Input() seleccion: SeleccionHorario = { inicioIdx: null, finIdx: null };
  @Input() deshabilitado = false;
  @Output() seleccionChange = new EventEmitter<SeleccionHorario>();

  private readonly toast = inject(ToastService);

  etiquetaSlot(idx: number): string {
    return formatearSlot(idx, SLOT_MINUTOS);
  }

  estadoSlots(): EstadoSlot[] {
    const habilInicioMin = minutosDesdeHora(HORA_HABIL_INICIO);
    const habilFinMin = minutosDesdeHora(HORA_HABIL_FIN);

    const bloqueos = [
      ...this.reservas
        .filter((r) => r.UMG_Estado === 'R')
        .map((r) => ({
          inicio: minutosDesdeHora(r.UMG_Hora_Inicio),
          fin: minutosDesdeHora(r.UMG_Hora_Fin),
          motivo: `Reservado — ${r.UMG_Docente_Nombre}`,
        })),
      ...this.condiciones
        .filter((c) => c.UMG_Estado === 1)
        .map((c) => ({
          inicio: minutosDesdeHora(c.UMG_Hora_Inicio),
          fin: minutosDesdeHora(c.UMG_Hora_Fin),
          motivo: `${c.UMG_Tipo}: ${c.UMG_Motivo}`,
        })),
    ];

    return Array.from({ length: TOTAL_SLOTS }, (_, idx) => {
      const inicioSlot = idx * SLOT_MINUTOS;
      const finSlot = inicioSlot + SLOT_MINUTOS;

      if (inicioSlot < habilInicioMin || finSlot > habilFinMin) {
        return { estado: 'fuera', motivo: `Fuera de horario hábil (${HORA_HABIL_INICIO}–${HORA_HABIL_FIN})` } as const;
      }

      const choque = bloqueos.find((b) => b.inicio < finSlot && b.fin > inicioSlot);
      if (choque) {
        return { estado: 'ocupado', motivo: choque.motivo } as const;
      }

      return { estado: 'disponible', motivo: null } as const;
    });
  }

  claseSlot(idx: number, slot: EstadoSlot): string {
    const seleccionado = this.estaSeleccionado(idx);

    if (seleccionado) {
      return 'bg-accent-gradient text-white shadow-glow-violet font-semibold';
    }
    if (slot.estado === 'ocupado') {
      return 'bg-rose-500/25 text-rose-100/80';
    }
    if (slot.estado === 'fuera') {
      return 'bg-white/5 text-white/25';
    }
    return 'bg-white/10 text-white/70 hover:bg-white/20 hover:text-white border border-white/10';
  }

  private estaSeleccionado(idx: number): boolean {
    const { inicioIdx, finIdx } = this.seleccion;
    if (inicioIdx === null || finIdx === null) return false;
    return idx >= Math.min(inicioIdx, finIdx) && idx <= Math.max(inicioIdx, finIdx);
  }

  manejarClic(idx: number): void {
    if (this.deshabilitado) return;
    const slots = this.estadoSlots();
    if (slots[idx].estado !== 'disponible') return;

    const { inicioIdx } = this.seleccion;

    if (inicioIdx === null) {
      this.seleccionChange.emit({ inicioIdx: idx, finIdx: idx });
      return;
    }

    if (idx === inicioIdx && this.seleccion.finIdx === inicioIdx) {
      this.seleccionChange.emit({ inicioIdx: null, finIdx: null });
      return;
    }

    const nuevoInicio = Math.min(inicioIdx, idx);
    const nuevoFin = Math.max(inicioIdx, idx);

    if (nuevoFin - nuevoInicio + 1 > MAX_SLOTS_SELECCION) {
      this.toast.error('La reserva no puede superar 4 horas continuas.');
      return;
    }

    for (let i = nuevoInicio; i <= nuevoFin; i += 1) {
      if (slots[i].estado !== 'disponible') {
        this.toast.error('El rango elegido cruza un horario no disponible.');
        return;
      }
    }

    this.seleccionChange.emit({ inicioIdx: nuevoInicio, finIdx: nuevoFin });
  }
}
