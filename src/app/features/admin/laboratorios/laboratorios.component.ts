import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { Lab } from '../../../core/models';
import { LabsService } from '../../../core/services/labs.service';
import { ToastService } from '../../../core/services/toast.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LabFormModalComponent } from './lab-form-modal.component';

type ModalEstado = 'nuevo' | Lab | null;

@Component({
  selector: 'umg-laboratorios',
  standalone: true,
  imports: [CommonModule, EmptyStateComponent, LabFormModalComponent],
  template: `
    <div>
      <div class="flex items-center justify-between mb-6">
        <div>
          <h1 class="font-display text-2xl text-white mb-1">Laboratorios</h1>
          <p class="text-sm text-muted">Espacios disponibles para reserva.</p>
        </div>
        <button
          type="button"
          (click)="modal.set('nuevo')"
          class="rounded-lg bg-accent-gradient text-white text-sm font-semibold px-4 py-2.5 hover:brightness-110 transition shadow-glow-violet shrink-0"
        >
          + Nuevo laboratorio
        </button>
      </div>

      @if (cargando()) {
        <p class="text-sm text-muted">Cargando…</p>
      } @else if (labs().length === 0) {
        <umg-empty-state mensaje="No hay laboratorios registrados." />
      } @else {
        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          @for (lab of labs(); track lab.UMG_ID) {
            <div class="glass rounded-xl2 p-5">
              <div class="flex items-start justify-between gap-2">
                <h3 class="font-display text-base text-white">{{ lab.UMG_Nombre }}</h3>
                <span
                  class="inline-flex px-2.5 py-1 rounded-full text-xs font-medium shrink-0"
                  [class]="lab.UMG_Estado === 1 ? 'bg-emerald-500/20 text-emerald-200' : 'bg-white/10 text-white/50'"
                >
                  {{ lab.UMG_Estado === 1 ? 'Activo' : 'Inactivo' }}
                </span>
              </div>
              <button type="button" (click)="modal.set(lab)" class="mt-4 text-sm font-medium text-cyan-300 hover:text-cyan-200">
                Editar
              </button>
            </div>
          }
        </div>
      }
    </div>

    @if (modal()) {
      <umg-lab-form-modal
        [lab]="labSeleccionado()"
        (cerrar)="modal.set(null)"
        (exito)="modal.set(null); cargar()"
      />
    }
  `,
})
export class LaboratoriosComponent implements OnInit {
  private readonly labsService = inject(LabsService);
  private readonly toast = inject(ToastService);

  readonly labs = signal<Lab[]>([]);
  readonly cargando = signal(true);
  readonly modal = signal<ModalEstado>(null);

  // Se necesita este método (en vez de comparar modal() inline en el
  // template) porque Angular no puede angostar el tipo de dos llamadas
  // *separadas* a la misma función signal: cada `modal()` devuelve el tipo
  // completo `'nuevo' | Lab | null`. Llamándolo una sola vez aquí sí se
  // angosta correctamente a `Lab | null`.
  labSeleccionado(): Lab | null {
    const m = this.modal();
    return m === 'nuevo' ? null : m;
  }

  async ngOnInit(): Promise<void> {
    await this.cargar();
  }

  async cargar(): Promise<void> {
    this.cargando.set(true);
    try {
      this.labs.set(await this.labsService.listar());
    } catch {
      this.toast.error('No se pudieron cargar los laboratorios.');
    } finally {
      this.cargando.set(false);
    }
  }
}
