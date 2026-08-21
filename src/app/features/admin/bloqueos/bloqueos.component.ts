import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { Condicion, Lab } from '../../../core/models';
import { CondicionesService } from '../../../core/services/condiciones.service';
import { LabsService } from '../../../core/services/labs.service';
import { ToastService } from '../../../core/services/toast.service';
import { formatearFechaCorta, hhmm } from '../../../core/utils/horario';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { CondicionFormModalComponent } from './condicion-form-modal.component';

type ModalEstado = 'nuevo' | Condicion | null;

@Component({
  selector: 'umg-bloqueos',
  standalone: true,
  imports: [CommonModule, EmptyStateComponent, CondicionFormModalComponent],
  template: `
    <div>
      <div class="flex items-center justify-between mb-6">
        <div>
          <h1 class="font-display text-2xl text-white mb-1">Bloqueos</h1>
          <p class="text-sm text-muted">Mantenimientos, asuetos y actividades que restringen la disponibilidad.</p>
        </div>
        <button
          type="button"
          (click)="modal.set('nuevo')"
          class="rounded-lg bg-accent-gradient text-white text-sm font-semibold px-4 py-2.5 hover:brightness-110 transition shadow-glow-violet shrink-0"
        >
          + Nuevo bloqueo
        </button>
      </div>

      @if (cargando()) {
        <p class="text-sm text-muted">Cargando…</p>
      } @else if (condiciones().length === 0) {
        <umg-empty-state mensaje="No hay bloqueos registrados." />
      } @else {
        <div class="glass rounded-xl2 overflow-hidden overflow-x-auto">
          <table class="w-full text-sm">
            <thead class="text-white/50 text-xs uppercase tracking-wide border-b border-white/10">
              <tr>
                <th class="text-left font-medium px-4 py-3">Tipo</th>
                <th class="text-left font-medium px-4 py-3">Laboratorio</th>
                <th class="text-left font-medium px-4 py-3">Fecha</th>
                <th class="text-left font-medium px-4 py-3">Horario</th>
                <th class="text-left font-medium px-4 py-3">Motivo</th>
                <th class="text-left font-medium px-4 py-3">Estado</th>
                <th class="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody class="divide-y divide-white/8">
              @for (c of condiciones(); track c.UMG_ID) {
                <tr>
                  <td class="px-4 py-3 font-medium text-white">{{ c.UMG_Tipo }}</td>
                  <td class="px-4 py-3 text-white/70">{{ c.UMG_Lab_Nombre }}</td>
                  <td class="px-4 py-3 text-white/70">{{ formatearFecha(c.UMG_Fecha) }}</td>
                  <td class="px-4 py-3 text-white/70 font-mono text-xs">{{ hora(c.UMG_Hora_Inicio) }} – {{ hora(c.UMG_Hora_Fin) }}</td>
                  <td class="px-4 py-3 text-white/70 max-w-xs truncate">{{ c.UMG_Motivo }}</td>
                  <td class="px-4 py-3">
                    <span
                      class="inline-flex px-2.5 py-1 rounded-full text-xs font-medium"
                      [class]="c.UMG_Estado === 1 ? 'bg-amber-500/20 text-amber-200' : 'bg-white/10 text-white/50'"
                    >
                      {{ c.UMG_Estado === 1 ? 'Activo' : 'Inactivo' }}
                    </span>
                  </td>
                  <td class="px-4 py-3 text-right">
                    <button type="button" (click)="modal.set(c)" class="text-cyan-300 hover:text-cyan-200 text-xs font-medium">
                      Editar
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    @if (modal()) {
      <umg-condicion-form-modal
        [condicion]="condicionSeleccionada()"
        [labs]="labs()"
        (cerrar)="modal.set(null)"
        (exito)="modal.set(null); cargar()"
      />
    }
  `,
})
export class BloqueosComponent implements OnInit {
  private readonly condicionesService = inject(CondicionesService);
  private readonly labsService = inject(LabsService);
  private readonly toast = inject(ToastService);

  readonly condiciones = signal<Condicion[]>([]);
  readonly labs = signal<Lab[]>([]);
  readonly cargando = signal(true);
  readonly modal = signal<ModalEstado>(null);

  formatearFecha = formatearFechaCorta;
  hora = hhmm;

  // Mismo motivo que en LaboratoriosComponent: Angular no angosta el tipo
  // entre dos llamadas separadas al signal `modal()` dentro del template.
  condicionSeleccionada(): Condicion | null {
    const m = this.modal();
    return m === 'nuevo' ? null : m;
  }

  async ngOnInit(): Promise<void> {
    this.labs.set(await this.labsService.listar().catch(() => []));
    await this.cargar();
  }

  async cargar(): Promise<void> {
    this.cargando.set(true);
    try {
      this.condiciones.set(await this.condicionesService.listar());
    } catch {
      this.toast.error('No se pudieron cargar los bloqueos.');
    } finally {
      this.cargando.set(false);
    }
  }
}
