import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DataService } from '../../core/services/data.service';
import { isoDate, sumarDias } from '../../data/mock-data';
import { BadgeComponent } from '../../shared/components/badge';
import { ChartComponent } from '../../shared/components/chart';
import { PageHeaderComponent } from '../../shared/components/page-header';
import { StatCardComponent } from '../../shared/components/stat-card';
import { fechaCorta, iniciales, numero, soles } from '../../shared/format';

@Component({
  selector: 'app-admin-inicio',
  imports: [RouterLink, PageHeaderComponent, StatCardComponent, ChartComponent, BadgeComponent],
  styleUrl: './inicio.scss',
  template: `
    <app-page-header titulo="El pulso de La Bóveda" subtitulo="Una lectura serena del movimiento de la casa.">
      <div class="chips">
        @for (p of periodos; track p.valor) {
          <button type="button" class="chip" [class.active]="periodo() === p.valor" (click)="periodo.set(p.valor)">{{ p.label }}</button>
        }
      </div>
    </app-page-header>

    @if (periodo() === 'personalizado') {
      <section class="card mb-16">
        <div class="card-body row wrap">
          <div class="field" style="margin:0"><label>Desde</label><input type="date" [value]="desde()" (change)="desde.set($any($event.target).value)" /></div>
          <div class="field" style="margin:0"><label>Hasta</label><input type="date" [value]="hasta()" (change)="hasta.set($any($event.target).value)" /></div>
          <span class="muted small">{{ rangoLabel() }}</span>
        </div>
      </section>
    }

    <div class="grid grid-4">
      <app-stat-card icon="payments" [value]="soles(ingresosPeriodo())" [sub]="'Generado durante ' + rangoLabel()" label="Ingresos" accent="green" [trend]="tendencia()" />
      <app-stat-card icon="event_available" [value]="citasPeriodo() + ''" sub="Reservas que recibió la casa" label="Citas" accent="gold" />
      <app-stat-card icon="content_cut" [value]="completadas() + ''" sub="Experiencias entregadas a los clientes" label="Servicios completados" accent="blue" />
      <app-stat-card icon="receipt_long" [value]="soles(ticketPromedio())" sub="Valor medio de cada visita" label="Ticket promedio" accent="violet" />
      <app-stat-card icon="group" [value]="clientesRegistrados() + ''" sub="Miembros que forman la comunidad" label="Clientes registrados" accent="violet" />
      <app-stat-card icon="inventory_2" [value]="productosVendidos() + ''" sub="Productos que salieron de la vitrina" label="Productos vendidos" accent="blue" />
      <app-stat-card icon="warning" [value]="bajoStock().length + ''" sub="Piezas que piden reposición pronto" label="Productos bajo stock" accent="red" />
      <app-stat-card icon="savings" [value]="soles(ingresosMes())" sub="El ritmo del mes en curso" label="Ingresos del mes" accent="gold" />
    </div>

    <div class="split mt-24">
      <section class="card">
        <div class="card-head"><div><h3>Ingresos por día</h3><p>{{ rangoLabel() }}</p></div></div>
        <div class="card-body">
          <app-chart tipo="line" [labels]="serieDias().labels" [data]="serieDias().data" seriesLabel="Ingresos (S/)" [height]="260" />
        </div>
      </section>
      <section class="card">
        <div class="card-head"><div><h3>Ranking de barberos</h3><p>Ingresos generados</p></div></div>
        <div class="card-body ranking">
          @for (r of ranking(); track r.barberoId; let i = $index) {
            <div class="rank-row">
              <span class="rank-pos">{{ i + 1 }}</span>
              <span class="avatar avatar-sm" [style.background]="barberoColor(r.barberoId)">{{ iniciales(barberoNombre(r.barberoId)) }}</span>
              <div class="rank-info">
                <strong>{{ barberoNombre(r.barberoId) }}</strong>
                <small class="muted">{{ r.completadas }} atenciones · {{ r.comision }}</small>
              </div>
              <div class="rank-bar"><span [style.width.%]="pctRanking(r.ingresos)"></span></div>
              <strong class="rank-value">{{ soles(r.ingresos) }}</strong>
            </div>
          }
        </div>
      </section>
    </div>

    <div class="grid grid-3 mt-24">
      <section class="card">
        <div class="card-head"><div><h3>Servicios más solicitados</h3><p>Demanda del periodo</p></div></div>
        <div class="card-body">
          <app-chart tipo="doughnut" [labels]="topLabels()" [data]="topData()" [height]="220" />
        </div>
      </section>
      <section class="card">
        <div class="card-head"><div><h3>Métodos de pago</h3><p>Distribución de ingresos</p></div></div>
        <div class="card-body">
          <app-chart tipo="doughnut" [labels]="metodoLabels()" [data]="metodoData()" [height]="220" [colors]="pagoColores" />
        </div>
      </section>
      <section class="card">
        <div class="card-head"><div><h3>Reservas vs Walk-in</h3><p>Origen de las atenciones</p></div></div>
        <div class="card-body">
          <app-chart tipo="doughnut" [labels]="['Reservas', 'Walk-in']" [data]="walkinData()" [height]="220" [colors]="walkinColores" />
        </div>
      </section>
    </div>

    <div class="split mt-24">
      <section class="card">
        <div class="card-head"><div><h3>Evolución de ingresos mensuales</h3><p>Últimos 6 meses</p></div></div>
        <div class="card-body">
          <app-chart tipo="bar" [labels]="serieMeses().labels" [data]="serieMeses().data" seriesLabel="Ingresos (S/)" [height]="240" />
        </div>
      </section>
      <section class="card">
        <div class="card-head">
          <div><h3>Alertas de inventario</h3><p>Productos por debajo del mínimo</p></div>
          <a routerLink="/administrador/inventario" class="btn btn-ghost btn-sm">Inventario</a>
        </div>
        <div class="card-body">
          @for (p of bajoStock(); track p.id) {
            <div class="stock-row">
              <span class="material-symbols-rounded">inventory_2</span>
              <div class="stock-info"><strong>{{ p.nombre }}</strong><small class="muted">Stock {{ p.stock }} · mínimo {{ p.stockMinimo }}</small></div>
              <span class="low-badge">Reponer</span>
            </div>
          } @empty {
            <p class="muted text-center" style="padding:14px 0">Todo el inventario está en niveles óptimos.</p>
          }
        </div>
      </section>
    </div>

    <section class="card mt-24">
      <div class="card-head">
        <div><h3>Últimas ventas</h3><p>Movimientos recientes</p></div>
        <a routerLink="/administrador/ventas" class="btn btn-ghost btn-sm">Ver todas</a>
      </div>
      <div class="table-wrap">
        <table class="data">
          <thead><tr><th>Cliente</th><th class="hide-sm">Detalle</th><th class="hide-sm">Barbero</th><th>Total</th><th>Método</th><th class="hide-sm">Fecha</th></tr></thead>
          <tbody>
            @for (v of ultimasVentas(); track v.id) {
              <tr>
                <td class="cell-strong">{{ v.clienteNombre }}</td>
                <td class="hide-sm muted">{{ v.items.length }} ítem(s)</td>
                <td class="hide-sm">{{ v.barberoNombre }}</td>
                <td class="price">{{ soles(v.total) }}</td>
                <td><app-badge [estado]="v.metodoPago" [texto]="v.metodoPago" /></td>
                <td class="hide-sm muted">{{ fechaCorta(v.fecha) }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </section>
  `,
})
export class AdminInicioComponent {
  private readonly data = inject(DataService);

  readonly soles = soles;
  readonly numero = numero;
  readonly fechaCorta = fechaCorta;
  readonly iniciales = iniciales;

  readonly pagoColores = ['#c9a15b', '#7c8a7a', '#5f7f9e', '#8a6f9e'];
  readonly walkinColores = ['#c9a15b', '#7c8a7a'];

  readonly periodos = [
    { valor: 'hoy', label: 'Hoy' },
    { valor: '7d', label: '7 días' },
    { valor: 'mes', label: 'Este mes' },
    { valor: 'anterior', label: 'Mes anterior' },
    { valor: 'personalizado', label: 'Personalizado' },
  ];
  readonly periodo = signal('7d');
  readonly desde = signal(isoDate(sumarDias(new Date(), -6)));
  readonly hasta = signal(this.data.hoy());

  readonly rango = computed(() => {
    const hoy = this.data.hoy();
    const hoyDate = new Date(`${hoy}T00:00:00`);
    switch (this.periodo()) {
      case 'hoy':
        return { desde: hoy, hasta: hoy };
      case '7d':
        return { desde: isoDate(sumarDias(hoyDate, -6)), hasta: hoy };
      case 'mes':
        return { desde: isoDate(new Date(hoyDate.getFullYear(), hoyDate.getMonth(), 1)), hasta: hoy };
      case 'anterior': {
        const inicio = new Date(hoyDate.getFullYear(), hoyDate.getMonth() - 1, 1);
        const fin = new Date(hoyDate.getFullYear(), hoyDate.getMonth(), 0);
        return { desde: isoDate(inicio), hasta: isoDate(fin) };
      }
      default:
        return { desde: this.desde(), hasta: this.hasta() };
    }
  });

  readonly rangoLabel = computed(() => `${fechaCorta(this.rango().desde)} — ${fechaCorta(this.rango().hasta)}`);

  readonly ingresosPeriodo = computed(() => this.data.ingresosEnRango(this.rango().desde, this.rango().hasta));
  readonly ingresosMes = computed(() => this.data.ingresosMes());
  readonly tendencia = computed(() => {
    const r = this.rango();
    const prevDesde = isoDate(sumarDias(new Date(`${r.desde}T00:00:00`), -7));
    const prev = this.data.ingresosEnRango(prevDesde, r.desde);
    const actual = this.ingresosPeriodo();
    if (!prev) return '+100%';
    const pct = ((actual - prev) / prev) * 100;
    return `${pct >= 0 ? '+' : ''}${pct.toFixed(0)}%`;
  });
  readonly citasPeriodo = computed(
    () => this.data.citasEnRango(this.rango().desde, this.rango().hasta).filter((c) => c.estado !== 'cancelada').length,
  );
  readonly completadas = computed(() =>
    this.data.serviciosCompletadosEnRango(this.rango().desde, this.rango().hasta),
  );
  readonly clientesRegistrados = computed(() => this.data.clientes().length);
  readonly ticketPromedio = computed(() => {
    const vs = this.data.ventasEnRango(this.rango().desde, this.rango().hasta);
    return vs.length ? this.ingresosPeriodo() / vs.length : 0;
  });
  readonly productosVendidos = computed(() =>
    this.data
      .ventasEnRango(this.rango().desde, this.rango().hasta)
      .flatMap((v) => v.items)
      .filter((i) => i.tipo === 'producto')
      .reduce((a, i) => a + i.cantidad, 0),
  );
  readonly bajoStock = computed(() => this.data.productosBajoStock());

  readonly serieDias = computed(() => {
    const r = this.rango();
    const labels: string[] = [];
    const data: number[] = [];
    const inicio = new Date(`${r.desde}T00:00:00`);
    const fin = new Date(`${r.hasta}T00:00:00`);
    const totalDias = Math.min(45, Math.max(1, Math.round((fin.getTime() - inicio.getTime()) / 86400000) + 1));
    for (let i = 0; i < totalDias; i++) {
      const d = sumarDias(inicio, i);
      const iso = isoDate(d);
      labels.push(d.toLocaleDateString('es-PE', { day: '2-digit', month: 'short' }));
      data.push(+this.data.ingresosEnRango(iso, iso).toFixed(2));
    }
    return { labels, data };
  });

  readonly serieMeses = computed(() => this.data.serieIngresosPorMes(6));
  readonly ranking = computed(() => this.data.rankingBarberos(this.rango().desde, this.rango().hasta));
  readonly maxRanking = computed(() => Math.max(1, ...this.ranking().map((r) => r.ingresos)));

  readonly topLabels = computed(() => this.data.topServicios(this.rango().desde, this.rango().hasta).map((s) => s.nombre));
  readonly topData = computed(() => this.data.topServicios(this.rango().desde, this.rango().hasta).map((s) => s.total));
  readonly metodoLabels = computed(() => this.data.ventasPorMetodo(this.rango().desde, this.rango().hasta).map((m) => m.metodo));
  readonly metodoData = computed(() => this.data.ventasPorMetodo(this.rango().desde, this.rango().hasta).map((m) => +m.total.toFixed(2)));
  readonly walkinData = computed(() => {
    const r = this.data.reservasVsWalkin(this.rango().desde, this.rango().hasta);
    return [r.reservas, r.walkin];
  });

  readonly ultimasVentas = computed(() =>
    [...this.data.ventas()].sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 6),
  );

  barberoNombre(id: string): string {
    return this.data.barberoPorId(id)?.nombre ?? 'Barbero';
  }
  barberoColor(id: string): string {
    return this.data.barberoPorId(id)?.color ?? '#7c8a7a';
  }
  pctRanking(ingresos: number): number {
    return Math.max(4, (ingresos / this.maxRanking()) * 100);
  }
}
