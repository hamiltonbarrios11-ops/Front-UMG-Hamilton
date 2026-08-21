import { Component, Input } from '@angular/core';
import { ESTADOS_RESERVA } from '../../../core/constants/constants';
import { EstadoReserva } from '../../../core/models';

@Component({
  selector: 'umg-badge-estado',
  standalone: true,
  template: `
    <span
      class="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold"
      [class]="clase().claseFondo + ' ' + clase().claseTexto"
    >
      {{ clase().etiqueta }}
    </span>
  `,
})
export class BadgeEstadoComponent {
  @Input({ required: true }) estado!: EstadoReserva | string;

  clase() {
    return (
      ESTADOS_RESERVA[this.estado] ?? {
        etiqueta: this.estado,
        claseTexto: 'text-white/70',
        claseFondo: 'bg-white/10',
      }
    );
  }
}
