import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { DataService } from '../../core/services/data.service';
import { isoDate, sumarDias } from '../../data/mock-data';
import { BadgeComponent } from '../../shared/components/badge';
import { ChartComponent } from '../../shared/components/chart';
import { PageHeaderComponent } from '../../shared/components/page-header';
import { StatCardComponent } from '../../shared/components/stat-card';
import { iniciales, soles } from '../../shared/format';

@Component({
  selector: 'app-barbero-inicio',
  imports: [RouterLink, PageHeaderComponent, StatCardComponent, BadgeComponent, ChartComponent],
  styleUrl: './inicio.scss',
  template: `
    @if (barbero(); as b) {
      <app-page-header [titulo]="'Hola, ' + primerNombre(b.nombre)" subtitulo="Este es el resumen de tu jornada en La Bóveda.">
        <a routerLink="/barbero/agenda" class="btn btn-primary">
          <span class="material-symbols-rounded">calendar_month</span> Ver agenda
        </a>
      </app-page-header>

      <div class="grid grid-4">
        <app-stat-card icon="today" [value]="citasHoy().length + ''" sub="Experiencias reservadas para ti" label="Agenda de hoy" accent="gold" />
        <app-stat-card icon="pending_actions" [value]="pendientes() + ''" sub="A la espera de tu confirmación" label="Por confirmar" accent="red" />
        <app-stat-card icon="content_cut" [value]="completadasHoy() + ''" sub="Clientes que ya pasaron por tu silla" label="Completadas hoy" accent="blue" />
        <app-stat-card icon="payments" [value]="soles(ingresosHoy())" sub="Lo que has generado en tu jornada" label="Ingresos de hoy" accent="green" />
      </div>

      <div class="split mt-24">
        <div class="stack">
          <section class="card next-card">
            <div class="card-head">
              <div><h3>Próxima atención</h3><p>Tu siguiente cliente</p></div>
              <a routerLink="/barbero/agenda" class="btn btn-ghost btn-sm">Agenda completa</a>
            </div>
            <div class="card-body">
              @if (proxima(); as p) {
                <div class="next">
                  <span class="next-hour">{{ p.hora }}</span>
                  <div class="next-info">
                    <div class="row-between wrap">
                      <h4>{{ cliente(p.clienteId) }}</h4>
                      <app-badge [estado]="p.estado" />
                    </div>
                    <p class="muted">{{ servicio(p.servicioId) }} · {{ p.duracionMin }} min · {{ soles(p.precio) }}</p>
                  </div>
                  <a class="btn btn-primary btn-sm" [routerLink]="['/barbero/atencion']" [queryParams]="{ cita: p.id }">
                    Atender
                  </a>
                </div>
              } @else {
                <div class="empty-inline">
                  <span class="material-symbols-rounded">event_available</span>
                  <div><strong>Sin atenciones pendientes</strong><p class="muted">Puedes registrar una atención walk-in.</p></div>
                  <a routerLink="/barbero/atencion" class="btn btn-outline btn-sm">Walk-in</a>
                </div>
              }
            </div>
          </section>

          <section class="card">
            <div class="card-head">
              <div><h3>Agenda de hoy</h3><p>{{ citasHoy().length }} citas programadas</p></div>
            </div>
            <div class="card-body stack">
              @for (c of citasHoy(); track c.id) {
                <div class="agenda-row">
                  <span class="time">{{ c.hora }}</span>
                  <span class="line"></span>
                  <div class="agenda-info">
                    <strong>{{ cliente(c.clienteId) }}</strong>
                    <small class="muted">{{ servicio(c.servicioId) }} · {{ c.duracionMin }} min</small>
                  </div>
                  <app-badge [estado]="c.estado" />
                  @if (c.estado === 'pendiente' || c.estado === 'confirmada') {
                    <a class="icon-btn" [routerLink]="['/barbero/atencion']" [queryParams]="{ cita: c.id }" title="Atender">
                      <span class="material-symbols-rounded">arrow_forward</span>
                    </a>
                  }
                </div>
              } @empty {
                <p class="muted text-center" style="padding:16px 0">No tienes citas para hoy.</p>
              }
            </div>
          </section>

          <section class="card">
            <div class="card-head"><div><h3>Mi rendimiento</h3><p>Ingresos generados en los últimos 7 días</p></div></div>
            <div class="card-body">
              <app-chart tipo="bar" [labels]="semana().labels" [data]="semana().data" seriesLabel="Ingresos (S/)" [height]="230" />
            </div>
          </section>
        </div>

        <div class="stack">
          <section class="card">
            <div class="card-body">
              <p class="eyebrow">Tu comisión</p>
              <div class="commission">{{ soles(comisionPendiente()) }}</div>
              <p class="muted small">Pendiente de liquidación · {{ b.comisionPct }}% de tu trabajo</p>
              <hr class="divider" />
              <div class="mini-line"><span>Ganado hoy</span><strong>{{ soles(comisionHoy()) }}</strong></div>
              <div class="mini-line"><span>Clientes atendidos</span><strong>{{ completadasHoy() }}</strong></div>
              <a routerLink="/barbero/ganancias" class="btn btn-outline btn-block mt-16">Ver ganancias</a>
            </div>
          </section>

          <section class="card">
            <div class="card-head"><div><h3>Estados de hoy</h3><p>Distribución de citas</p></div></div>
            <div class="card-body">
              @if (citasHoy().length) {
                <app-chart tipo="doughnut" [labels]="estadoLabels()" [data]="estadoData()" [height]="200" [colors]="estadoColores" />
              } @else {
                <p class="muted text-center" style="padding:20px 0">Sin citas registradas hoy.</p>
              }
            </div>
          </section>

          <section class="card profile-mini">
            <div class="card-body">
              <div class="row">
                <span class="avatar" [style.background]="b.color">{{ iniciales(b.nombre) }}</span>
                <div>
                  <strong>{{ b.nombre }}</strong>
                  <p class="muted small">{{ b.especialidades.join(' · ') }}</p>
                </div>
              </div>
              <div class="row-between mt-16">
                <span class="muted small"><span class="material-symbols-rounded star">star</span> {{ b.rating }} de calificación</span>
                <app-badge [estado]="b.disponible ? 'activo' : 'inactivo'" [texto]="b.disponible ? 'Disponible' : 'No disponible'" />
              </div>
            </div>
          </section>
        </div>
      </div>
    }
  `,
})
export class BarberoInicioComponent {
  private readonly data = inject(DataService);
  private readonly auth = inject(AuthService);

  readonly soles = soles;
  readonly iniciales = iniciales;
  readonly estadoColores = ['#a9741c', '#3f6e94', '#7a5a9e', '#3f7d5a', '#b4443c'];

  readonly barberoId = computed(() => this.auth.usuario()?.barberoId ?? 'b2');
  readonly barbero = computed(() => this.data.barberoPorId(this.barberoId()));
  readonly citasHoy = computed(() =>
    this.data.citasHoyBarbero(this.barberoId()).filter((c) => c.estado !== 'cancelada'),
  );
  readonly pendientes = computed(() => this.citasHoy().filter((c) => c.estado === 'pendiente').length);

  readonly atencionesHoy = computed(() => {
    const hoy = this.data.hoy();
    return this.data.atenciones().filter((a) => a.barberoId === this.barberoId() && a.fin.slice(0, 10) === hoy);
  });
  readonly completadasHoy = computed(() => this.atencionesHoy().length);
  readonly ingresosHoy = computed(() => this.atencionesHoy().reduce((a, x) => a + x.importeTotal, 0));
  readonly comisionHoy = computed(() => this.atencionesHoy().reduce((a, x) => a + x.comisionMonto, 0));
  readonly comisionPendiente = computed(() => this.data.comisionesPendientesBarbero(this.barberoId()));

  readonly proxima = computed(() => {
    const citas = this.citasHoy().filter((c) => c.estado === 'pendiente' || c.estado === 'confirmada' || c.estado === 'en_atencion');
    return citas.sort((a, b) => a.hora.localeCompare(b.hora))[0];
  });

  readonly estadoLabels = computed(() => {
    const citas = this.citasHoy();
    const labels: string[] = [];
    for (const c of citas) {
      const label = c.estado === 'en_atencion' ? 'En atención' : c.estado.charAt(0).toUpperCase() + c.estado.slice(1);
      if (!labels.includes(label)) labels.push(label);
    }
    return labels;
  });
  readonly estadoData = computed(() => {
    const citas = this.citasHoy();
    return this.estadoLabels().map((label) => {
      const key = label === 'En atención' ? 'en_atencion' : label.toLowerCase();
      return citas.filter((c) => c.estado === key).length;
    });
  });

  readonly semana = computed(() => {
    const labels: string[] = [];
    const data: number[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = sumarDias(new Date(), -i);
      const iso = isoDate(d);
      labels.push(d.toLocaleDateString('es-PE', { weekday: 'short' }));
      const total = this.data
        .atenciones()
        .filter((a) => a.barberoId === this.barberoId() && a.fin.slice(0, 10) === iso)
        .reduce((acc, a) => acc + a.importeTotal, 0);
      data.push(+total.toFixed(2));
    }
    return { labels, data };
  });

  primerNombre(nombre: string): string {
    return nombre.split(' ')[0];
  }
  cliente(id: string): string {
    return this.data.clientePorId(id)?.nombre ?? 'Cliente';
  }
  servicio(id: string): string {
    return this.data.servicioPorId(id)?.nombre ?? 'Servicio';
  }
}
