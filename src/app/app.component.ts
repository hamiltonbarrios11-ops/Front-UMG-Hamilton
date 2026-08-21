import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BackgroundMeshComponent } from './shared/components/background-mesh/background-mesh.component';
import { ToastHostComponent } from './shared/components/toast-host/toast-host.component';

@Component({
  selector: 'umg-root',
  standalone: true,
  imports: [RouterOutlet, BackgroundMeshComponent, ToastHostComponent],
  template: `
    <umg-background-mesh />
    <router-outlet />
    <umg-toast-host />
  `,
})
export class AppComponent {}
