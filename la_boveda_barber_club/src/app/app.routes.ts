import { Routes } from '@angular/router';
import { roleGuard } from './core/guards/role.guard';
import { ShellComponent } from './layout/shell';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login').then((m) => m.LoginComponent),
  },
  {
    path: 'cliente',
    component: ShellComponent,
    canActivate: [roleGuard(['cliente'])],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'inicio' },
      { path: 'inicio', loadComponent: () => import('./features/cliente/inicio').then((m) => m.ClienteInicioComponent) },
      { path: 'servicios', loadComponent: () => import('./features/cliente/servicios').then((m) => m.ClienteServiciosComponent) },
      { path: 'reservar', loadComponent: () => import('./features/cliente/reservar').then((m) => m.ClienteReservarComponent) },
      { path: 'historial', loadComponent: () => import('./features/cliente/historial').then((m) => m.ClienteHistorialComponent) },
      { path: 'rewards', loadComponent: () => import('./features/cliente/rewards').then((m) => m.ClienteRewardsComponent) },
      { path: 'cuenta', loadComponent: () => import('./features/cliente/cuenta').then((m) => m.ClienteCuentaComponent) },
    ],
  },
  {
    path: 'barbero',
    component: ShellComponent,
    canActivate: [roleGuard(['barbero'])],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'inicio' },
      { path: 'inicio', loadComponent: () => import('./features/barbero/inicio').then((m) => m.BarberoInicioComponent) },
      { path: 'agenda', loadComponent: () => import('./features/barbero/agenda').then((m) => m.BarberoAgendaComponent) },
      { path: 'atencion', loadComponent: () => import('./features/barbero/atencion').then((m) => m.BarberoAtencionComponent) },
      { path: 'ganancias', loadComponent: () => import('./features/barbero/ganancias').then((m) => m.BarberoGananciasComponent) },
      { path: 'perfil', loadComponent: () => import('./features/barbero/perfil').then((m) => m.BarberoPerfilComponent) },
    ],
  },
  {
    path: 'administrador',
    component: ShellComponent,
    canActivate: [roleGuard(['administrador'])],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'inicio' },
      { path: 'inicio', loadComponent: () => import('./features/administrador/inicio').then((m) => m.AdminInicioComponent) },
      { path: 'citas', loadComponent: () => import('./features/administrador/citas').then((m) => m.AdminCitasComponent) },
      { path: 'clientes', loadComponent: () => import('./features/administrador/clientes').then((m) => m.AdminClientesComponent) },
      { path: 'barberos', loadComponent: () => import('./features/administrador/barberos').then((m) => m.AdminBarberosComponent) },
      { path: 'servicios', loadComponent: () => import('./features/administrador/servicios').then((m) => m.AdminServiciosComponent) },
      { path: 'ventas', loadComponent: () => import('./features/administrador/ventas').then((m) => m.AdminVentasComponent) },
      { path: 'inventario', loadComponent: () => import('./features/administrador/inventario').then((m) => m.AdminInventarioComponent) },
      { path: 'comisiones', loadComponent: () => import('./features/administrador/comisiones').then((m) => m.AdminComisionesComponent) },
      { path: 'crm', loadComponent: () => import('./features/administrador/crm').then((m) => m.AdminCrmComponent) },
      { path: 'reportes', loadComponent: () => import('./features/administrador/reportes').then((m) => m.AdminReportesComponent) },
      { path: 'asistente', loadComponent: () => import('./features/administrador/asistente').then((m) => m.AdminAsistenteComponent) },
      { path: 'configuracion', loadComponent: () => import('./features/administrador/configuracion').then((m) => m.AdminConfiguracionComponent) },
    ],
  },
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: '**', redirectTo: 'login' },
];
