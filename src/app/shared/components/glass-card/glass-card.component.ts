import { Component, Input } from '@angular/core';

@Component({
  selector: 'umg-glass-card',
  standalone: true,
  template: `
    <div class="glass rounded-xl2" [class.p-6]="!noPadding">
      <ng-content />
    </div>
  `,
})
export class GlassCardComponent {
  @Input() noPadding = false;
}
