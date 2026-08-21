import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { Reserva } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { ReservasService } from '../../../core/services/reservas.service';
import { ToastService } from '../../../core/services/toast.service';
import { extraerMensajeError } from '../../../core/utils/http-error';
import { formatearFechaCorta, hhmm } from '../../../core/utils/horario';
import { BadgeEstadoComponent } from '../../../shared/components/badge-estado/badge-estado.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'umg-mis-reservas',
  standalone: true,
  imports: [CommonModule, BadgeEstadoComponent, ConfirmDialogComponent, EmptyStateComponent],
  template: `
    <div>
      <h1 class="font-display text-2xl text-white mb-1">Mis reservas</h1>
      <p class="text-sm text-muted mb-6">Historial de tus reservas de laboratorio.</p>

      @if (cargando()) {
        <p class="text-sm text-muted">Cargando…</p>
      } @else if (reservas().length === 0) {
        <umg-empty-state mensaje="Todavía no tienes reservas registradas." />
      } @else {
        <div class="glass rounded-xl2 overflow-hidden overflow-x-auto">
          <table class="w-full text-sm">
            <thead class="text-white/50 text-xs uppercase tracking-wide border-b border-white/10">
              <tr>
                <th class="text-left font-medium px-4 py-3">Laboratorio</th>
                <th class="text-left font-medium px-4 py-3">Fecha</th>
                <th class="text-left font-medium px-4 py-3">Horario</th>
                <th class="text-left font-medium px-4 py-3">Motivo</th>
                <th class="text-left font-medium px-4 py-3">Estado</th>
                <th class="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody class="divide-y divide-white/8">
              @for (r of reservas(); track r.UMG_ID) {
                <tr>
                  <td class="px-4 py-3 font-medium text-white">{{ r.UMG_Lab_Nombre }}</td>
                  <td class="px-4 py-3 text-white/70">{{ formatearFecha(r.UMG_Fecha_Reserva) }}</td>
                  <td class="px-4 py-3 text-white/70 font-mono text-xs">{{ hora(r.UMG_Hora_Inicio) }} – {{ hora(r.UMG_Hora_Fin) }}</td>
                  <td class="px-4 py-3 text-white/70 max-w-xs truncate">{{ r.UMG_Motivo }}</td>
                  <td class="px-4 py-3"><umg-badge-estado [estado]="r.UMG_Estado" /></td>
                  <td class="px-4 py-3 text-right">
                    @if (r.UMG_Estado === 'R') {
                      <button
                        type="button"
                        (click)="porCancelar.set(r)"
                        class="text-rose-300 hover:text-rose-200 text-xs font-medium"
                      >
                        Cancelar
                      </button>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    @if (porCancelar(); as reserva) {
      <umg-confirm-dialog
        titulo="Cancelar reserva"
        [mensaje]="'¿Confirmas cancelar la reserva de ' + reserva.UMG_Lab_Nombre + ' del ' + formatearFecha(reserva.UMG_Fecha_Reserva) + '?'"
        textoConfirmar="Sí, cancelar"
        textoCancelar="Volver"
        tono="peligro"
        [cargando]="cancelando()"
        (cancelar)="porCancelar.set(null)"
        (confirmar)="confirmarCancelacion()"
      />
    }
  `,
})
export class MisReservasComponent implements OnInit {
  private readonly reservasService = inject(ReservasService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly reservas = signal<Reserva[]>([]);
  readonly cargando = signal(true);
  readonly porCancelar = signal<Reserva | null>(null);
  readonly cancelando = signal(false);

  formatearFecha = formatearFechaCorta;
  hora = hhmm;

  async ngOnInit(): Promise<void> {
    await this.cargar();
  }

  async cargar(): Promise<void> {
    const usuario = this.auth.usuario();
    if (!usuario) return;
    this.cargando.set(true);
    try {
      this.reservas.set(await this.reservasService.listar({ userId: usuario.UMG_ID }));
    } catch {
      this.toast.error('No se pudieron cargar tus reservas.');
    } finally {
      this.cargando.set(false);
    }
  }

  async confirmarCancelacion(): Promise<void> {
    const reserva = this.porCancelar();
    const usuario = this.auth.usuario();
    if (!reserva || !usuario) return;

    this.cancelando.set(true);
    try {
      await this.reservasService.cancelar(reserva.UMG_ID, usuario.UMG_ID);
      this.toast.success('Reserva cancelada.');
      this.porCancelar.set(null);
      await this.cargar();
    } catch (err) {
      this.toast.error(extraerMensajeError(err, 'No se pudo cancelar la reserva.'));
    } finally {
      this.cancelando.set(false);
    }
  }
}
