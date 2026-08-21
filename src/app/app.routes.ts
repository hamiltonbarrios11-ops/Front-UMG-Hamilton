import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin.guard';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./layout/dashboard-layout/dashboard-layout.component').then((m) => m.DashboardLayoutComponent),
    children: [
      {
        path: 'docente/nueva-reserva',
        loadComponent: () =>
          import('./features/docente/nueva-reserva/nueva-reserva.component').then((m) => m.NuevaReservaComponent),
      },
      {
        path: 'docente/mis-reservas',
        loadComponent: () =>
          import('./features/docente/mis-reservas/mis-reservas.component').then((m) => m.MisReservasComponent),
      },
      {
        path: 'admin/reservas',
        canActivate: [adminGuard],
        loadComponent: () => import('./features/admin/reservas/reservas.component').then((m) => m.ReservasAdminComponent),
      },
      {
        path: 'admin/usuarios',
        canActivate: [adminGuard],
        loadComponent: () => import('./features/admin/usuarios/usuarios.component').then((m) => m.UsuariosComponent),
      },
      {
        path: 'admin/laboratorios',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./features/admin/laboratorios/laboratorios.component').then((m) => m.LaboratoriosComponent),
      },
      {
        path: 'admin/bloqueos',
        canActivate: [adminGuard],
        loadComponent: () => import('./features/admin/bloqueos/bloqueos.component').then((m) => m.BloqueosComponent),
      },
      {
        path: 'admin/bitacora',
        canActivate: [adminGuard],
        loadComponent: () => import('./features/admin/bitacora/bitacora.component').then((m) => m.BitacoraComponent),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
