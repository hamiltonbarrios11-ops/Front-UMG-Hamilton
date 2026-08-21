import { Component, EventEmitter, Input, Output } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'umg-modal-base',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <div class="fixed inset-0 z-40 flex items-center justify-center p-4 bg-ink-950/70 backdrop-blur-sm">
      <div
        class="glass-solid w-full rounded-xl2 shadow-glass max-h-[90vh] overflow-y-auto"
        [style.max-width]="maxWidth"
      >
        <div class="flex items-start justify-between gap-4 px-6 pt-6 pb-4 border-b border-white/10">
          <div>
            <h2 class="font-display text-lg text-white">{{ titulo }}</h2>
            @if (subtitulo) {
              <p class="text-sm text-muted mt-0.5">{{ subtitulo }}</p>
            }
          </div>
          <button
            type="button"
            (click)="cerrar.emit()"
            class="text-white/50 hover:text-white transition p-1 -m-1"
            aria-label="Cerrar"
          >
            <lucide-icon name="x" [size]="18" />
          </button>
        </div>
        <div class="px-6 py-5">
          <ng-content />
        </div>
      </div>
    </div>
  `,
})
export class ModalBaseComponent {
  @Input() titulo = '';
  @Input() subtitulo = '';
  @Input() maxWidth = '32rem';
  @Output() cerrar = new EventEmitter<void>();
}
