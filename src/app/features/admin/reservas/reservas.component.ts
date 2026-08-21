import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Lab, Reserva, Usuario } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { LabsService } from '../../../core/services/labs.service';
import { ReservasService } from '../../../core/services/reservas.service';
import { UsuariosService } from '../../../core/services/usuarios.service';
import { ToastService } from '../../../core/services/toast.service';
import { extraerMensajeError } from '../../../core/utils/http-error';
import { formatearFechaCorta, hhmm } from '../../../core/utils/horario';
import { BadgeEstadoComponent } from '../../../shared/components/badge-estado/badge-estado.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { ReservaFormModalComponent } from './reserva-form-modal.component';

@Component({
  selector: 'umg-reservas-admin',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    BadgeEstadoComponent,
    ConfirmDialogComponent,
    EmptyStateComponent,
    ReservaFormModalComponent,
  ],
  template: `
    <div>
      <div class="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h1 class="font-display text-2xl text-white mb-1">Reservas</h1>
          <p class="text-sm text-muted">Listado global de reservas de todos los laboratorios.</p>
        </div>
      </div>

      <div class="grid sm:grid-cols-3 gap-3 mb-5">
        <select
          [(ngModel)]="filtroLab"
          (ngModelChange)="cargar()"
          class="rounded-lg bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400/60 transition"
        >
          <option [ngValue]="''">Todos los laboratorios</option>
          @for (lab of labs(); track lab.UMG_ID) {
            <option [ngValue]="lab.UMG_ID">{{ lab.UMG_Nombre }}</option>
          }
        </select>

        <input
          type="date"
          [(ngModel)]="filtroFecha"
          (ngModelChange)="cargar()"
          class="rounded-lg bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400/60 transition [color-scheme:dark]"
        />

        <select
          [(ngModel)]="filtroUsuario"
          (ngModelChange)="cargar()"
          class="rounded-lg bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400/60 transition"
        >
          <option [ngValue]="''">Todos los docentes</option>
          @for (docente of docentes(); track docente.UMG_ID) {
            <option [ngValue]="docente.UMG_ID">{{ docente.UMG_Nombre }} {{ docente.UMG_Apellido }}</option>
          }
        </select>
      </div>

      @if (cargando()) {
        <p class="text-sm text-muted">Cargando…</p>
      } @else if (reservas().length === 0) {
        <umg-empty-state mensaje="No hay reservas para los filtros seleccionados." />
      } @else {
        <div class="glass rounded-xl2 overflow-hidden overflow-x-auto">
          <table class="w-full text-sm">
            <thead class="text-white/50 text-xs uppercase tracking-wide border-b border-white/10">
              <tr>
                <th class="text-left font-medium px-4 py-3">Docente</th>
                <th class="text-left font-medium px-4 py-3">Laboratorio</th>
                <th class="text-left font-medium px-4 py-3">Fecha</th>
                <th class="text-left font-medium px-4 py-3">Horario</th>
                <th class="text-left font-medium px-4 py-3">Estado</th>
                <th class="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody class="divide-y divide-white/8">
              @for (r of reservas(); track r.UMG_ID) {
                <tr>
                  <td class="px-4 py-3">
                    <p class="font-medium text-white">{{ r.UMG_Docente_Nombre }}</p>
                    <p class="text-xs text-white/40">{{ r.UMG_Docente_Correo }}</p>
                  </td>
                  <td class="px-4 py-3 text-white/70">{{ r.UMG_Lab_Nombre }}</td>
                  <td class="px-4 py-3 text-white/70">{{ formatearFecha(r.UMG_Fecha_Reserva) }}</td>
                  <td class="px-4 py-3 text-white/70 font-mono text-xs">{{ hora(r.UMG_Hora_Inicio) }} – {{ hora(r.UMG_Hora_Fin) }}</td>
                  <td class="px-4 py-3"><umg-badge-estado [estado]="r.UMG_Estado" /></td>
                  <td class="px-4 py-3 text-right whitespace-nowrap">
                    @if (r.UMG_Estado === 'R') {
                      <button type="button" (click)="porEditar.set(r)" class="text-cyan-300 hover:text-cyan-200 text-xs font-medium mr-3">
                        Editar
                      </button>
                      <button type="button" (click)="porCancelar.set(r)" class="text-rose-300 hover:text-rose-200 text-xs font-medium">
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

    @if (porEditar(); as reserva) {
      <umg-reserva-form-modal
        [reserva]="reserva"
        (cerrar)="porEditar.set(null)"
        (exito)="porEditar.set(null); cargar()"
      />
    }

    @if (porCancelar(); as reserva) {
      <umg-confirm-dialog
        titulo="Cancelar reserva"
        [mensaje]="'¿Confirmas cancelar la reserva de ' + reserva.UMG_Docente_Nombre + ' en ' + reserva.UMG_Lab_Nombre + '?'"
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
export class ReservasAdminComponent implements OnInit {
  private readonly reservasService = inject(ReservasService);
  private readonly labsService = inject(LabsService);
  private readonly usuariosService = inject(UsuariosService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly reservas = signal<Reserva[]>([]);
  readonly labs = signal<Lab[]>([]);
  readonly usuarios = signal<Usuario[]>([]);
  readonly cargando = signal(true);
  readonly porEditar = signal<Reserva | null>(null);
  readonly porCancelar = signal<Reserva | null>(null);
  readonly cancelando = signal(false);

  filtroLab: number | '' = '';
  filtroFecha = '';
  filtroUsuario: number | '' = '';

  formatearFecha = formatearFechaCorta;
  hora = hhmm;

  docentes() {
    return this.usuarios().filter((u) => u.UMG_Rol_Nombre === 'Docente');
  }

  async ngOnInit(): Promise<void> {
    const [labs, usuarios] = await Promise.all([
      this.labsService.listar().catch(() => []),
      this.usuariosService.listar().catch(() => []),
    ]);
    this.labs.set(labs);
    this.usuarios.set(usuarios);
    await this.cargar();
  }

  async cargar(): Promise<void> {
    this.cargando.set(true);
    try {
      this.reservas.set(
        await this.reservasService.listar({
          labId: this.filtroLab || undefined,
          fecha: this.filtroFecha || undefined,
          userId: this.filtroUsuario || undefined,
        })
      );
    } catch {
      this.toast.error('No se pudieron cargar las reservas.');
    } finally {
      this.cargando.set(false);
    }
  }

  async confirmarCancelacion(): Promise<void> {
    const reserva = this.porCancelar();
    const admin = this.auth.usuario();
    if (!reserva || !admin) return;

    this.cancelando.set(true);
    try {
      await this.reservasService.cancelar(reserva.UMG_ID, admin.UMG_ID);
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
