import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { DataService } from '../../core/services/data.service';
import { BadgeComponent } from '../../shared/components/badge';
import { StatCardComponent } from '../../shared/components/stat-card';
import { fechaCorta, iniciales, soles } from '../../shared/format';

@Component({
  selector: 'app-cliente-inicio',
  imports: [RouterLink, StatCardComponent, BadgeComponent],
  styleUrl: './inicio.scss',
  template: `
    @if (cliente(); as c) {
      <section class="hero">
        <div class="hero-text">
          <p class="eyebrow">Bienvenido a La Bóveda</p>
          <h1>Hola, {{ primerNombre(c.nombre) }}.</h1>
          <p class="hero-sub">Tu próxima experiencia premium te espera. Reserva, acumula y disfruta.</p>
          <div class="row wrap mt-16">
            <a routerLink="/cliente/reservar" class="btn btn-primary btn-lg">
              <span class="material-symbols-rounded">event_available</span> Reservar ahora
            </a>
            <a routerLink="/cliente/servicios" class="btn btn-outline btn-lg">
              Ver servicios
            </a>
          </div>
        </div>
        <div class="hero-visual">
          <div class="monogram">B</div>
          <p>Barber Club</p>
          <span>Calle Ayacucho · Ica</span>
        </div>
      </section>

      <div class="grid grid-4 mt-24">
        <app-stat-card icon="event" [value]="proxima() ? fechaCorta(proxima()!.fecha) : 'Sin citas'" [sub]="proxima() ? proxima()!.hora + ' · ' + servicioNombre(proxima()!.servicioId) : 'Reserva tu próxima visita'" label="Próxima cita" accent="gold" />
        <app-stat-card icon="loyalty" [value]="puntos() + ' pts'" [sub]="'Nivel ' + nivel().nombre" label="Bóveda Rewards" accent="violet" />
        <app-stat-card icon="content_cut" [value]="stats().visitas + ''" sub="Atenciones realizadas" label="Visitas" accent="blue" />
        <app-stat-card icon="savings" [value]="soles(stats().gasto)" sub="Consumo acumulado" label="Gasto total" accent="green" />
      </div>

      <div class="split mt-24">
        <div class="stack">
          <section class="card">
            <div class="card-head">
              <div>
                <h3>Próxima reserva</h3>
                <p>Detalles de tu siguiente cita</p>
              </div>
              <a routerLink="/cliente/historial" class="btn btn-ghost btn-sm">Ver todas</a>
            </div>
            <div class="card-body">
              @if (proxima(); as p) {
                <div class="booking">
                  <div class="booking-date">
                    <strong>{{ p.fecha.slice(8, 10) }}</strong>
                    <span>{{ mesDe(p.fecha) }}</span>
                  </div>
                  <div class="booking-info">
                    <div class="row-between wrap">
                      <h4>{{ servicioNombre(p.servicioId) }}</h4>
                      <app-badge [estado]="p.estado" />
                    </div>
                    <p class="muted">
                      <span class="material-symbols-rounded">schedule</span> {{ p.hora }} · {{ p.duracionMin }} min
                      <span class="material-symbols-rounded">person</span> {{ barberoNombre(p.barberoId) }}
                    </p>
                    <p class="price">{{ soles(p.precio) }}</p>
                  </div>
                </div>
              } @else {
                <div class="empty-inline">
                  <span class="material-symbols-rounded">event_busy</span>
                  <div>
                    <strong>No tienes reservas próximas</strong>
                    <p class="muted">Agenda tu siguiente visita en segundos.</p>
                  </div>
                  <a routerLink="/cliente/reservar" class="btn btn-primary btn-sm">Reservar</a>
                </div>
              }
            </div>
          </section>

          <section class="card">
            <div class="card-head">
              <div>
                <h3>Servicios destacados</h3>
                <p>Los favoritos de nuestros clientes</p>
              </div>
              <a routerLink="/cliente/servicios" class="btn btn-ghost btn-sm">Catálogo</a>
            </div>
            <div class="card-body">
              <div class="mini-services">
                @for (s of destacados(); track s.id) {
                  <a class="mini-service" [routerLink]="['/cliente/reservar']" [queryParams]="{ servicio: s.id }">
                    <span class="mini-icon material-symbols-rounded" [style.color]="s.color" [style.background]="s.color + '18'">{{ s.icono }}</span>
                    <div>
                      <strong>{{ s.nombre }}</strong>
                      <small>{{ s.duracionMin }} min · {{ soles(s.precio) }}</small>
                    </div>
                    <span class="material-symbols-rounded arrow">chevron_right</span>
                  </a>
                }
              </div>
            </div>
          </section>

          <section class="card">
            <div class="card-head">
              <div>
                <h3>Historial reciente</h3>
                <p>Últimas atenciones</p>
              </div>
              <a routerLink="/cliente/historial" class="btn btn-ghost btn-sm">Ver historial</a>
            </div>
            <div class="table-wrap">
              <table class="data">
                <thead>
                  <tr><th>Servicio</th><th class="hide-sm">Barbero</th><th>Fecha</th><th>Estado</th></tr>
                </thead>
                <tbody>
                  @for (c of recientes(); track c.id) {
                    <tr>
                      <td class="cell-strong">{{ servicioNombre(c.servicioId) }}</td>
                      <td class="hide-sm">{{ barberoNombre(c.barberoId) }}</td>
                      <td>{{ fechaCorta(c.fecha) }}</td>
                      <td><app-badge [estado]="c.estado" /></td>
                    </tr>
                  } @empty {
                    <tr><td colspan="4" class="muted text-center">Aún no tienes atenciones registradas.</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <div class="stack">
          <section class="card rewards-card">
            <div class="card-body">
              <div class="row-between">
                <p class="eyebrow">Bóveda Rewards</p>
                <span class="level-badge">{{ nivel().nombre }}</span>
              </div>
              <div class="points">{{ puntos() }} <small>pts</small></div>
              @if (siguiente(); as sig) {
                <p class="muted small">Te faltan <strong>{{ sig.minPuntos - puntos() }} pts</strong> para {{ sig.nombre }}.</p>
                <div class="progress"><span [style.width.%]="progreso()"></span></div>
              } @else {
                <p class="muted small">¡Has alcanzado el nivel máximo Black!</p>
                <div class="progress"><span style="width:100%"></span></div>
              }
              <ul class="benefits">
                @for (b of nivel().beneficios; track b) {
                  <li><span class="material-symbols-rounded">check_circle</span>{{ b }}</li>
                }
              </ul>
              <a routerLink="/cliente/rewards" class="btn btn-outline btn-block">Ver mis recompensas</a>
            </div>
          </section>

          <section class="card">
            <div class="card-head"><h3>Notificaciones</h3></div>
            <div class="card-body stack">
              @for (n of notificaciones(); track n.id) {
                <div class="notif-item">
                  <span class="material-symbols-rounded">{{ n.tipo === 'alerta' ? 'warning' : 'notifications' }}</span>
                  <div>
                    <strong>{{ n.titulo }}</strong>
                    <p class="muted">{{ n.mensaje }}</p>
                  </div>
                </div>
              } @empty {
                <p class="muted">Sin notificaciones por ahora.</p>
              }
            </div>
          </section>

          <section class="card info-card">
            <div class="card-body">
              <div class="row">
                <span class="avatar" [style.background]="'var(--gold)'">B</span>
                <div>
                  <strong>La Bóveda Barber Club</strong>
                  <p class="muted small">{{ c.nombre }}</p>
                </div>
              </div>
              <hr class="divider" />
              <p class="row muted small"><span class="material-symbols-rounded">location_on</span> Calle Ayacucho, Ica, Perú</p>
              <p class="row muted small"><span class="material-symbols-rounded">call</span> +51 956 214 880</p>
              <p class="row muted small"><span class="material-symbols-rounded">schedule</span> Lun–Sáb · 09:00 a 20:00</p>
              <p class="row muted small"><span class="material-symbols-rounded">badge</span> Prop. Percy Palomino Tanta</p>
            </div>
          </section>
        </div>
      </div>
    }
  `,
})
export class ClienteInicioComponent {
  readonly data = inject(DataService);
  readonly auth = inject(AuthService);
  readonly soles = soles;
  readonly fechaCorta = fechaCorta;
  readonly iniciales = iniciales;

  readonly clienteId = computed(() => this.auth.usuario()?.clienteId ?? 'c1');
  readonly cliente = computed(() => this.data.clientePorId(this.clienteId()));
  readonly proxima = computed(() => this.data.proximaCitaCliente(this.clienteId()));
  readonly puntos = computed(() => this.data.puntosCliente(this.clienteId()));
  readonly nivel = computed(() => this.data.nivelCliente(this.clienteId()));
  readonly siguiente = computed(() => this.data.siguienteNivel(this.clienteId()));
  readonly stats = computed(() => this.data.statsCliente(this.clienteId()));
  readonly destacados = computed(() => this.data.serviciosActivos().slice(0, 3));
  readonly recientes = computed(() =>
    this.data.citasDeCliente(this.clienteId()).filter((c) => c.estado === 'completada').slice(0, 5),
  );
  readonly notificaciones = computed(() =>
    this.data.notificaciones().filter((n) => n.para === 'cliente').slice(0, 3),
  );

  readonly progreso = computed(() => {
    const sig = this.siguiente();
    const nivelActual = this.nivel();
    if (!sig) return 100;
    const rango = sig.minPuntos - nivelActual.minPuntos;
    const avance = this.puntos() - nivelActual.minPuntos;
    return Math.max(4, Math.min(100, (avance / rango) * 100));
  });

  primerNombre(nombre: string): string {
    return nombre.split(' ')[0];
  }
  servicioNombre(id: string): string {
    return this.data.servicioPorId(id)?.nombre ?? 'Servicio';
  }
  barberoNombre(id: string): string {
    return this.data.barberoPorId(id)?.nombre ?? 'Barbero';
  }
  mesDe(iso: string): string {
    return new Date(`${iso}T00:00:00`).toLocaleDateString('es-PE', { month: 'short' });
  }
}
