import { NgClass } from '@angular/common';
import { Component, inject } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'umg-toast-host',
  standalone: true,
  imports: [LucideAngularModule, NgClass],
  template: `
    <div class="fixed top-5 right-5 z-50 flex flex-col gap-2 w-[min(22rem,90vw)]">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="glass rounded-xl2 px-4 py-3 flex items-start gap-3 text-sm shadow-glass">
          <span
            class="mt-0.5 h-2 w-2 rounded-full shrink-0"
            [ngClass]="{
              'bg-emerald-400': toast.tipo === 'success',
              'bg-rose-400': toast.tipo === 'error',
              'bg-cyan-400': toast.tipo === 'info'
            }"
          ></span>
          <p class="flex-1 text-white/90 leading-snug">{{ toast.mensaje }}</p>
          <button
            type="button"
            (click)="toastService.descartar(toast.id)"
            class="text-white/40 hover:text-white/80 transition"
            aria-label="Cerrar notificación"
          >
            <lucide-icon name="x" [size]="14" />
          </button>
        </div>
      }
    </div>
  `,
})
export class ToastHostComponent {
  readonly toastService = inject(ToastService);
}
