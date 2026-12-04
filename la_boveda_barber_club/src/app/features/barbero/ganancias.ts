import { Component, computed, inject, signal } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { DataService } from '../../core/services/data.service';
import { isoDate, sumarDias } from '../../data/mock-data';
import { BadgeComponent } from '../../shared/components/badge';
import { ChartComponent } from '../../shared/components/chart';
import { PageHeaderComponent } from '../../shared/components/page-header';
import { StatCardComponent } from '../../shared/components/stat-card';
import { fechaCorta, soles } from '../../shared/format';

@Component({
  selector: 'app-barbero-ganancias',
  imports: [PageHeaderComponent, StatCardComponent, ChartComponent, BadgeComponent],
  styleUrl: './ganancias.scss',
  template: `
    <app-page-header titulo="Ganancias y comisiones" subtitulo="Consulta tus ingresos generados y el detalle de tus comisiones.">
      <div class="chips">
        @for (p of periodos; track p.valor) {
          <button type="button" class="chip" [class.active]="periodo() === p.valor" (click)="periodo.set(p.valor)">{{ p.label }}</button>
        }
      </div>
    </app-page-header>

    <div class="grid grid-4">
      <app-stat-card icon="content_cut" [value]="servicios() + ''" [sub]="rangoLabel()" label="Servicios realizados" accent="blue" />
      <app-stat-card icon="point_of_sale" [value]="soles(ingresos())" sub="Facturado en el periodo" label="Ingresos generados" accent="green" />
      <app-stat-card icon="payments" [value]="soles(comision())" sub="Comisión del periodo" label="Mi comisión" accent="gold" />
      <app-stat-card icon="pending_actions" [value]="soles(pendiente())" sub="Por liquidar" label="Pendiente de pago" accent="red" />
    </div>

    <div class="split mt-24">
      <section class="card">
        <div class="card-head">
          <div><h3>Evolución de ingresos</h3><p>Últimos 14 días</p></div>
          <span class="muted small">Comisión actual {{ comisionPct() }}%</span>
        </div>
        <div class="card-body">
          <app-chart tipo="bar" [labels]="serie().labels" [data]="serie().data" seriesLabel="Ingresos (S/)" [height]="250" />
        </div>
      </section>

      <section class="card">
        <div class="card-head"><div><h3>Resumen del periodo</h3><p>{{ rangoLabel() }}</p></div></div>
        <div class="card-body">
          <div class="stat-line"><span>Ticket promedio</span><strong>{{ soles(ticket()) }}</strong></div>
          <div class="stat-line"><span>Servicios realizados</span><strong>{{ servicios() }}</strong></div>
          <div class="stat-line"><span>Productos vendidos</span><strong>{{ productosVendidos() }}</strong></div>
          <div class="stat-line"><span>Ingresos totales</span><strong>{{ soles(ingresos()) }}</strong></div>
          <div class="stat-line highlight"><span>Comisión generada</span><strong>{{ soles(comision()) }}</strong></div>
          <div class="rule-note">
            <span class="material-symbols-rounded">info</span>
            <p>La comisión se calcula con el porcentaje asignado a tu perfil ({{ comisionPct() }}%). Es configurable por el administrador.</p>
          </div>
        </div>
      </section>
    </div>

    <section class="card mt-24">
      <div class="card-head"><div><h3>Historial de comisiones</h3><p>Detalle por operación</p></div></div>
      <div class="table-wrap">
        <table class="data">
          <thead><tr><th>Fecha</th><th>Base</th><th>%</th><th class="text-right">Comisión</th><th>Estado</th></tr></thead>
          <tbody>
            @for (c of comisiones(); track c.id) {
              <tr>
                <td>{{ fechaCorta(c.fecha) }}</td>
                <td>{{ soles(c.base) }}</td>
                <td>{{ c.pct }}%</td>
                <td class="text-right price">{{ soles(c.monto) }}</td>
                <td><app-badge [estado]="c.estado" /></td>
              </tr>
            } @empty {
              <tr><td colspan="5" class="muted text-center">Sin comisiones registradas.</td></tr>
            }
          </tbody>
        </table>
      </div>
    </section>

    <section class="card mt-24">
      <div class="card-head"><div><h3>Servicios más realizados</h3><p>En el periodo seleccionado</p></div></div>
      <div class="card-body">
        <div class="breakdown">
          @for (b of breakdown(); track b.nombre) {
            <div class="bd-row">
              <div class="bd-info"><strong>{{ b.nombre }}</strong><small class="muted">{{ b.cantidad }} atenciones</small></div>
              <div class="bd-bar"><span [style.width.%]="b.pct"></span></div>
              <strong class="bd-total">{{ soles(b.ingresos) }}</strong>
            </div>
          } @empty {
            <p class="muted text-center">Sin datos en el periodo.</p>
          }
        </div>
      </div>
    </section>
  `,
})
export class BarberoGananciasComponent {
  private readonly data = inject(DataService);
  private readonly auth = inject(AuthService);

  readonly soles = soles;
  readonly fechaCorta = fechaCorta;

  readonly periodos = [
    { valor: 'hoy', label: 'Hoy' },
    { valor: 'semana', label: 'Esta semana' },
    { valor: 'mes', label: 'Este mes' },
  ];
  readonly periodo = signal('semana');

  readonly barberoId = computed(() => this.auth.usuario()?.barberoId ?? 'b2');
  readonly barbero = computed(() => this.data.barberoPorId(this.barberoId()));
  readonly comisionPct = computed(() => this.barbero()?.comisionPct ?? 50);

  readonly rango = computed(() => {
    const hoy = this.data.hoy();
    const hoyDate = new Date(`${hoy}T00:00:00`);
    if (this.periodo() === 'hoy') return { desde: hoy, hasta: hoy };
    if (this.periodo() === 'semana') return { desde: isoDate(sumarDias(hoyDate, -6)), hasta: hoy };
    const inicioMes = new Date(hoyDate.getFullYear(), hoyDate.getMonth(), 1);
    return { desde: isoDate(inicioMes), hasta: hoy };
  });

  readonly rangoLabel = computed(() => {
    const r = this.rango();
    return `${fechaCorta(r.desde)} — ${fechaCorta(r.hasta)}`;
  });

  readonly atencionesPeriodo = computed(() => {
    const r = this.rango();
    return this.data.atenciones().filter((a) => {
      const d = a.fin.slice(0, 10);
      return a.barberoId === this.barberoId() && d >= r.desde && d <= r.hasta;
    });
  });

  readonly servicios = computed(() => this.atencionesPeriodo().length);
  readonly ingresos = computed(() => this.atencionesPeriodo().reduce((a, x) => a + x.importeTotal, 0));
  readonly comision = computed(() => this.atencionesPeriodo().reduce((a, x) => a + x.comisionMonto, 0));
  readonly ticket = computed(() => (this.servicios() ? this.ingresos() / this.servicios() : 0));
  readonly productosVendidos = computed(() =>
    this.atencionesPeriodo().reduce((a, x) => a + x.productos.reduce((b, p) => b + p.cantidad, 0), 0),
  );
  readonly pendiente = computed(() => this.data.comisionesPendientesBarbero(this.barberoId()));

  readonly comisiones = computed(() =>
    this.data
      .comisionesBarbero(this.barberoId())
      .sort((a, b) => b.fecha.localeCompare(a.fecha))
      .slice(0, 20),
  );

  readonly serie = computed(() => {
    const labels: string[] = [];
    const data: number[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = sumarDias(new Date(), -i);
      const iso = isoDate(d);
      labels.push(d.toLocaleDateString('es-PE', { day: '2-digit', month: 'short' }));
      const total = this.data
        .atenciones()
        .filter((a) => a.barberoId === this.barberoId() && a.fin.slice(0, 10) === iso)
        .reduce((acc, a) => acc + a.importeTotal, 0);
      data.push(+total.toFixed(2));
    }
    return { labels, data };
  });

  readonly breakdown = computed(() => {
    const mapa = new Map<string, { cantidad: number; ingresos: number }>();
    for (const a of this.atencionesPeriodo()) {
      const prev = mapa.get(a.servicioNombre) ?? { cantidad: 0, ingresos: 0 };
      mapa.set(a.servicioNombre, { cantidad: prev.cantidad + 1, ingresos: prev.ingresos + a.importeServicio });
    }
    const arr = [...mapa.entries()].map(([nombre, v]) => ({ nombre, ...v }));
    const max = Math.max(1, ...arr.map((x) => x.ingresos));
    return arr
      .sort((a, b) => b.ingresos - a.ingresos)
      .map((x) => ({ ...x, pct: (x.ingresos / max) * 100 }));
  });
}
