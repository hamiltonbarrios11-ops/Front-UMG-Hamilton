import { Component, Input } from '@angular/core';

@Component({
  selector: 'umg-empty-state',
  standalone: true,
  template: `
    <div class="glass rounded-xl2 p-10 text-center">
      <p class="text-sm text-muted">{{ mensaje }}</p>
    </div>
  `,
})
export class EmptyStateComponent {
  @Input() mensaje = 'No hay datos para mostrar.';
}
