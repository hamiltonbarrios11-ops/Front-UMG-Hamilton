import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { LogEntry } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { LogsService } from '../../../core/services/logs.service';
import { ToastService } from '../../../core/services/toast.service';
import { formatearFechaHora } from '../../../core/utils/horario';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'umg-bitacora',
  standalone: true,
  imports: [CommonModule, EmptyStateComponent],
  template: `
    <div>
      <h1 class="font-display text-2xl text-white mb-1">Bitácora</h1>
      <p class="text-sm text-muted mb-6">Historial inmutable de operaciones sobre el sistema (últimos 100 registros).</p>

      @if (cargando()) {
        <p class="text-sm text-muted">Cargando…</p>
      } @else if (logs().length === 0) {
        <umg-empty-state mensaje="No hay registros en la bitácora." />
      } @else {
        <div class="glass rounded-xl2 overflow-hidden overflow-x-auto">
          <table class="w-full text-sm">
            <thead class="text-white/50 text-xs uppercase tracking-wide border-b border-white/10">
              <tr>
                <th class="text-left font-medium px-4 py-3">Fecha</th>
                <th class="text-left font-medium px-4 py-3">Acción</th>
                <th class="text-left font-medium px-4 py-3">Módulo</th>
                <th class="text-left font-medium px-4 py-3">Descripción</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-white/8">
              @for (l of logs(); track l.umg_id) {
                <tr>
                  <td class="px-4 py-3 text-white/50 text-xs font-mono whitespace-nowrap">
                    {{ formatearFechaHora(l.umg_fecha_registro) }}
                  </td>
                  <td class="px-4 py-3 font-medium text-white">{{ l.umg_accion }}</td>
                  <td class="px-4 py-3 text-white/70">{{ l.umg_modulo }}</td>
                  <td class="px-4 py-3 text-white/70">{{ l.umg_descripcion }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
})
export class BitacoraComponent implements OnInit {
  private readonly logsService = inject(LogsService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly logs = signal<LogEntry[]>([]);
  readonly cargando = signal(true);

  formatearFechaHora = formatearFechaHora;

  async ngOnInit(): Promise<void> {
    const usuario = this.auth.usuario();
    if (!usuario) return;
    try {
      this.logs.set(await this.logsService.listar(usuario.UMG_ID));
    } catch {
      this.toast.error('No se pudo cargar la bitácora.');
    } finally {
      this.cargando.set(false);
    }
  }
}
