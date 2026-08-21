import { Component } from '@angular/core';

@Component({
  selector: 'umg-background-mesh',
  standalone: true,
  template: `
    <div class="app-mesh-background" aria-hidden="true">
      <div
        class="app-mesh-background__blob app-mesh-background__blob--animated"
        style="width: 32rem; height: 32rem; top: -8rem; left: -6rem; background: #d946ef;"
      ></div>
      <div
        class="app-mesh-background__blob app-mesh-background__blob--animated"
        style="width: 26rem; height: 26rem; top: -4rem; right: -8rem; background: #22d3ee; animation-delay: -8s;"
      ></div>
      <div
        class="app-mesh-background__blob app-mesh-background__blob--animated"
        style="width: 34rem; height: 34rem; bottom: -12rem; left: 30%; background: #7c3aed; animation-delay: -14s;"
      ></div>
    </div>
  `,
})
export class BackgroundMeshComponent {}
