import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { Rol } from '../core/models';
import { AuthService } from '../core/services/auth.service';
import { DataService } from '../core/services/data.service';
import { ThemeService } from '../core/services/theme.service';

interface NavItem {
  label: string;
  ruta: string;
  icono: string;
}

interface NavGroup {
  titulo: string;
  items: NavItem[];
}

const NAV: Record<Rol, NavGroup[]> = {
  cliente: [
    {
      titulo: 'Mi club',
      items: [
        { label: 'Inicio', ruta: '/cliente/inicio', icono: 'home' },
        { label: 'Servicios', ruta: '/cliente/servicios', icono: 'content_cut' },
        { label: 'Reservar cita', ruta: '/cliente/reservar', icono: 'event_available' },
        { label: 'Mis citas', ruta: '/cliente/historial', icono: 'calendar_month' },
      ],
    },
    {
      titulo: 'Beneficios',
      items: [
        { label: 'Bóveda Rewards', ruta: '/cliente/rewards', icono: 'loyalty' },
        { label: 'Mi cuenta', ruta: '/cliente/cuenta', icono: 'person' },
      ],
    },
  ],
  barbero: [
    {
      titulo: 'Operación',
      items: [
        { label: 'Resumen', ruta: '/barbero/inicio', icono: 'dashboard' },
        { label: 'Mi agenda', ruta: '/barbero/agenda', icono: 'calendar_month' },
        { label: 'Atención de clientes', ruta: '/barbero/atencion', icono: 'content_cut' },
      ],
    },
    {
      titulo: 'Mi rendimiento',
      items: [
        { label: 'Ganancias', ruta: '/barbero/ganancias', icono: 'payments' },
        { label: 'Mi perfil', ruta: '/barbero/perfil', icono: 'badge' },
      ],
    },
  ],
  administrador: [
    {
      titulo: 'General',
      items: [
        { label: 'Dashboard', ruta: '/administrador/inicio', icono: 'dashboard' },
        { label: 'Reportes', ruta: '/administrador/reportes', icono: 'bar_chart' },
        { label: 'Asistente IA', ruta: '/administrador/asistente', icono: 'smart_toy' },
      ],
    },
    {
      titulo: 'Operación',
      items: [
        { label: 'Citas', ruta: '/administrador/citas', icono: 'calendar_month' },
        { label: 'Ventas y pagos', ruta: '/administrador/ventas', icono: 'point_of_sale' },
        { label: 'Inventario', ruta: '/administrador/inventario', icono: 'inventory_2' },
        { label: 'Comisiones', ruta: '/administrador/comisiones', icono: 'payments' },
      ],
    },
    {
      titulo: 'Gestión',
      items: [
        { label: 'Clientes', ruta: '/administrador/clientes', icono: 'group' },
        { label: 'Barberos', ruta: '/administrador/barberos', icono: 'content_cut' },
        { label: 'Servicios', ruta: '/administrador/servicios', icono: 'design_services' },
        { label: 'CRM y Rewards', ruta: '/administrador/crm', icono: 'loyalty' },
        { label: 'Configuración', ruta: '/administrador/configuracion', icono: 'settings' },
      ],
    },
  ],
};

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  styleUrl: './shell.scss',
  template: `
    @if (user(); as u) {
      <div class="app-shell" [class.drawer-open]="drawer()">
        <div class="scrim" (click)="drawer.set(false)"></div>

        <aside class="sidebar">
          <div class="brand">
            <span class="monogram">B</span>
            <div class="brand-text">
              <strong>La Bóveda</strong>
              <small>Barber Club</small>
            </div>
          </div>

          <div class="role-pill">
            <span class="material-symbols-rounded">{{ rolIcono(u.rol) }}</span>
            <span>{{ rolLabel(u.rol) }}</span>
            <em>demo</em>
          </div>

          <nav class="nav">
            @for (g of nav(); track g.titulo) {
              <div class="nav-group">
                <p class="nav-title">{{ g.titulo }}</p>
                @for (item of g.items; track item.ruta) {
                  <a
                    class="nav-link"
                    [routerLink]="item.ruta"
                    routerLinkActive="active"
                    (click)="drawer.set(false)"
                  >
                    <span class="material-symbols-rounded">{{ item.icono }}</span>
                    <span>{{ item.label }}</span>
                  </a>
                }
              </div>
            }
          </nav>

          <div class="sidebar-foot">
            <button type="button" class="btn btn-ghost btn-block" (click)="logout()">
              <span class="material-symbols-rounded">logout</span> Cerrar sesión
            </button>
            <p>Prototipo frontend · v1.0</p>
          </div>
        </aside>

        <div class="main">
          <header class="topbar">
            <button class="icon-btn only-mobile" type="button" (click)="drawer.set(true)" aria-label="Menú">
              <span class="material-symbols-rounded">menu</span>
            </button>
            <div class="topbar-title">
              <span class="crumb">{{ rolLabel(u.rol) }}</span>
              <h2>{{ pageTitle() }}</h2>
            </div>

            <div class="topbar-actions">
              <div class="demo-switch">
                <span class="material-symbols-rounded">swap_horiz</span>
                <select [value]="u.rol" (change)="cambiarRol($any($event.target).value)" aria-label="Cambiar perfil demo">
                  <option value="cliente">Cliente</option>
                  <option value="barbero">Barbero</option>
                  <option value="administrador">Administrador</option>
                </select>
              </div>

              <button class="icon-btn" type="button" (click)="theme.toggle()" aria-label="Cambiar tema">
                <span class="material-symbols-rounded">{{ theme.esOscuro() ? 'light_mode' : 'dark_mode' }}</span>
              </button>

              <div class="popover-wrap">
                <button class="icon-btn" type="button" (click)="toggleNotif()" aria-label="Notificaciones">
                  <span class="material-symbols-rounded">notifications</span>
                  @if (noLeidas() > 0) {
                    <span class="badge-count">{{ noLeidas() }}</span>
                  }
                </button>
                @if (notifOpen()) {
                  <div class="popover notif-pop">
                    <div class="pop-head">
                      <strong>Notificaciones</strong>
                      <span class="badge-count static">{{ noLeidas() }} nuevas</span>
                    </div>
                    <div class="notif-list">
                      @for (n of notificaciones(); track n.id) {
                        <button type="button" class="notif" [class.unread]="!n.leida" (click)="leer(n.id)">
                          <span class="material-symbols-rounded" [class]="'tone-' + n.tipo">{{ iconoNotif(n.tipo) }}</span>
                          <span class="notif-body">
                            <strong>{{ n.titulo }}</strong>
                            <small>{{ n.mensaje }}</small>
                          </span>
                        </button>
                      } @empty {
                        <p class="empty-notif">No tienes notificaciones.</p>
                      }
                    </div>
                  </div>
                }
              </div>

              <div class="popover-wrap">
                <button class="user-btn" type="button" (click)="toggleUser()">
                  <span class="avatar avatar-sm" [style.background]="u.avatarColor">{{ iniciales(u.nombre) }}</span>
                  <span class="user-meta only-desktop">
                    <strong>{{ u.nombre }}</strong>
                    <small>{{ u.email }}</small>
                  </span>
                  <span class="material-symbols-rounded only-desktop">expand_more</span>
                </button>
                @if (userOpen()) {
                  <div class="popover user-pop">
                    <div class="user-head">
                      <span class="avatar" [style.background]="u.avatarColor">{{ iniciales(u.nombre) }}</span>
                      <div>
                        <strong>{{ u.nombre }}</strong>
                        <small>{{ rolLabel(u.rol) }} · Cuenta demo</small>
                      </div>
                    </div>
                    <hr />
                    <button type="button" class="menu-item" (click)="irCuenta()">
                      <span class="material-symbols-rounded">account_circle</span> Mi cuenta
                    </button>
                    <button type="button" class="menu-item danger" (click)="logout()">
                      <span class="material-symbols-rounded">logout</span> Cerrar sesión
                    </button>
                  </div>
                }
              </div>
            </div>
          </header>

          <main class="content">
            <router-outlet />
          </main>
        </div>
      </div>
    }
  `,
})
export class ShellComponent {
  readonly auth = inject(AuthService);
  readonly theme = inject(ThemeService);
  readonly data = inject(DataService);
  private readonly router = inject(Router);

  readonly user = this.auth.usuario;
  readonly drawer = signal(false);
  readonly notifOpen = signal(false);
  readonly userOpen = signal(false);
  readonly pageTitle = signal('Inicio');

  readonly nav = computed<NavGroup[]>(() => {
    const u = this.user();
    return u ? NAV[u.rol] : [];
  });

  readonly notificaciones = computed(() => {
    const u = this.user();
    return this.data
      .notificaciones()
      .filter((n) => u && (n.para === u.rol || n.para === 'todos'))
      .sort((a, b) => b.fecha.localeCompare(a.fecha))
      .slice(0, 12);
  });

  readonly noLeidas = computed(() => this.notificaciones().filter((n) => !n.leida).length);

  constructor() {
    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.actualizarTitulo());
    this.actualizarTitulo();
  }

  private actualizarTitulo(): void {
    const url = this.router.url;
    const flat = this.nav().flatMap((g) => g.items);
    const activo = flat
      .filter((i) => url.startsWith(i.ruta))
      .sort((a, b) => b.ruta.length - a.ruta.length)[0];
    this.pageTitle.set(activo?.label ?? 'Inicio');
  }

  rolLabel(rol: Rol): string {
    return rol === 'administrador' ? 'Administrador' : rol === 'barbero' ? 'Barbero' : 'Cliente';
  }

  rolIcono(rol: Rol): string {
    return rol === 'administrador' ? 'admin_panel_settings' : rol === 'barbero' ? 'content_cut' : 'person';
  }

  iniciales(nombre: string): string {
    return nombre
      .split(' ')
      .slice(0, 2)
      .map((p) => p.charAt(0))
      .join('')
      .toUpperCase();
  }

  iconoNotif(tipo: string): string {
    return tipo === 'exito' ? 'check_circle' : tipo === 'alerta' ? 'warning' : 'info';
  }

  toggleNotif(): void {
    this.notifOpen.update((v) => !v);
    this.userOpen.set(false);
  }

  toggleUser(): void {
    this.userOpen.update((v) => !v);
    this.notifOpen.set(false);
  }

  leer(id: string): void {
    this.data.marcarNotificacionLeida(id);
  }

  cambiarRol(rol: Rol): void {
    this.auth.cambiarRol(rol);
    this.router.navigateByUrl(this.auth.rutaInicio(rol));
  }

  irCuenta(): void {
    this.userOpen.set(false);
    const rol = this.user()?.rol;
    if (rol === 'administrador') this.router.navigateByUrl('/administrador/configuracion');
    else if (rol === 'cliente') this.router.navigateByUrl('/cliente/cuenta');
    else this.router.navigateByUrl('/barbero/perfil');
  }

  logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}
