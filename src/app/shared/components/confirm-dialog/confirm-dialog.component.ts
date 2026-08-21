import { NgClass } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'umg-confirm-dialog',
  standalone: true,
  imports: [LucideAngularModule, NgClass],
  template: `
    <div class="fixed inset-0 z-40 flex items-center justify-center p-4 bg-ink-950/70 backdrop-blur-sm">
      <div class="glass-solid w-full max-w-sm rounded-xl2 shadow-glass p-6">
        <div
          class="h-11 w-11 rounded-full flex items-center justify-center mb-4"
          [ngClass]="tono === 'peligro' ? 'bg-rose-500/20' : 'bg-cyan-500/20'"
        >
          <lucide-icon
            name="shield-alert"
            [size]="20"
            [ngClass]="tono === 'peligro' ? 'text-rose-300' : 'text-cyan-300'"
          />
        </div>
        <h2 class="font-display text-base text-white mb-1">{{ titulo }}</h2>
        <p class="text-sm text-muted leading-relaxed">{{ mensaje }}</p>
        <div class="flex justify-end gap-3 mt-6">
          <button
            type="button"
            (click)="cancelar.emit()"
            class="px-4 py-2 rounded-lg text-sm font-medium text-white/70 hover:text-white transition"
          >
            {{ textoCancelar }}
          </button>
          <button
            type="button"
            (click)="confirmar.emit()"
            [disabled]="cargando"
            class="px-4 py-2 rounded-lg text-sm font-semibold text-white transition disabled:opacity-60"
            [ngClass]="
              tono === 'peligro'
                ? 'bg-gradient-to-r from-rose-500 to-fuchsia-600 hover:brightness-110'
                : 'bg-accent-gradient hover:brightness-110'
            "
          >
            {{ cargando ? 'Procesando…' : textoConfirmar }}
          </button>
        </div>
      </div>
    </div>
  `,
})
export class ConfirmDialogComponent {
  @Input() titulo = '¿Estás seguro?';
  @Input() mensaje = '';
  @Input() textoConfirmar = 'Confirmar';
  @Input() textoCancelar = 'Cancelar';
  @Input() tono: 'peligro' | 'normal' = 'normal';
  @Input() cargando = false;
  @Output() confirmar = new EventEmitter<void>();
  @Output() cancelar = new EventEmitter<void>();
}
