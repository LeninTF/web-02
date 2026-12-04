import { Component, computed, inject, signal } from '@angular/core';
import { DataService } from '../../core/services/data.service';
import { ToastService } from '../../core/services/toast.service';
import { isoDate, sumarDias } from '../../data/mock-data';
import { ChartComponent } from '../../shared/components/chart';
import { PageHeaderComponent } from '../../shared/components/page-header';
import { StatCardComponent } from '../../shared/components/stat-card';
import { fechaCorta, numero, soles } from '../../shared/format';

@Component({
  selector: 'app-admin-reportes',
  imports: [PageHeaderComponent, StatCardComponent, ChartComponent],
  styleUrl: './reportes.scss',
  template: `
    <app-page-header titulo="Reportes" subtitulo="Análisis de ingresos, rendimiento y comportamiento del negocio.">
      <div class="chips">
        @for (p of periodos; track p.valor) {
          <button type="button" class="chip" [class.active]="periodo() === p.valor" (click)="setPeriodo(p.valor)">{{ p.label }}</button>
        }
      </div>
    </app-page-header>

    <section class="card mb-16">
      <div class="card-body row wrap between">
        <div class="row wrap gap-16">
          <div class="field" style="margin:0"><label>Desde</label><input type="date" [value]="desde()" (change)="desde.set($any($event.target).value)" /></div>
          <div class="field" style="margin:0"><label>Hasta</label><input type="date" [value]="hasta()" (change)="hasta.set($any($event.target).value)" /></div>
          <span class="muted small">{{ rangoLabel() }}</span>
        </div>
        <div class="row gap-8">
          <button type="button" class="btn btn-outline btn-sm" (click)="exportarResumen()"><span class="material-symbols-rounded">download</span> Exportar resumen</button>
          <button type="button" class="btn btn-primary btn-sm" (click)="exportarDetalle()"><span class="material-symbols-rounded">table_view</span> Exportar detalle</button>
        </div>
      </div>
    </section>

    <div class="grid grid-4">
      <app-stat-card icon="payments" [value]="soles(ingresos())" sub="Ingresos totales" label="Facturación" accent="green" />
      <app-stat-card icon="content_cut" [value]="servicios() + ''" sub="Atenciones finalizadas" label="Servicios" accent="blue" />
      <app-stat-card icon="shopping_bag" [value]="productos() + ''" sub="Unidades de producto" label="Productos vendidos" accent="gold" />
      <app-stat-card icon="receipt_long" [value]="soles(ticket())" sub="Promedio por venta" label="Ticket promedio" accent="violet" />
      <app-stat-card icon="group" [value]="clientesAtendidos() + ''" sub="Clientes únicos" label="Clientes atendidos" accent="blue" />
      <app-stat-card icon="person_add" [value]="clientesNuevos() + ''" sub="En el periodo" label="Clientes nuevos" accent="green" />
      <app-stat-card icon="payments" [value]="soles(comisiones())" sub="Generadas" label="Comisiones" accent="gold" />
      <app-stat-card icon="event_available" [value]="citas() + ''" sub="Reservas cerradas" label="Citas completadas" accent="violet" />
    </div>

    <div class="split mt-24">
      <section class="card">
        <div class="card-head"><div><h3>Ingresos por día</h3><p>{{ rangoLabel() }}</p></div></div>
        <div class="card-body"><app-chart tipo="line" [labels]="serieDias().labels" [data]="serieDias().data" seriesLabel="Ingresos (S/)" [height]="260" /></div>
      </section>
      <section class="card">
        <div class="card-head"><div><h3>Ingresos por servicio</h3><p>Participación</p></div></div>
        <div class="card-body"><app-chart tipo="doughnut" [labels]="servicioLabels()" [data]="servicioData()" [height]="240" /></div>
      </section>
    </div>

    <div class="split mt-24">
      <section class="card">
        <div class="card-head"><div><h3>Ingresos por barbero</h3><p>Ranking del periodo</p></div></div>
        <div class="card-body"><app-chart tipo="bar" [labels]="barberoLabels()" [data]="barberoData()" seriesLabel="Ingresos (S/)" [height]="240" /></div>
      </section>
      <section class="card">
        <div class="card-head"><div><h3>Métodos de pago</h3><p>Distribución</p></div></div>
        <div class="card-body"><app-chart tipo="doughnut" [labels]="metodoLabels()" [data]="metodoData()" [height]="240" [colors]="pagoColores" /></div>
      </section>
    </div>

    <section class="card mt-24">
      <div class="card-head"><div><h3>Reporte detallado por día</h3><p>Desglose de actividad</p></div></div>
      <div class="table-wrap">
        <table class="data">
          <thead><tr><th>Fecha</th><th class="text-center">Ventas</th><th class="text-center">Servicios</th><th class="text-center">Productos</th><th class="text-right">Ingresos</th><th class="text-right">Ticket prom.</th></tr></thead>
          <tbody>
            @for (d of detalle(); track d.fecha) {
              <tr>
                <td class="cell-strong">{{ fechaCorta(d.fecha) }}</td>
                <td class="text-center">{{ d.ventas }}</td>
                <td class="text-center">{{ d.servicios }}</td>
                <td class="text-center">{{ d.productos }}</td>
                <td class="text-right price">{{ soles(d.ingresos) }}</td>
                <td class="text-right">{{ soles(d.ticket) }}</td>
              </tr>
            } @empty {
              <tr><td colspan="6" class="muted text-center" style="padding:18px">Sin actividad en el periodo.</td></tr>
            }
          </tbody>
        </table>
      </div>
    </section>

    <section class="card mt-24">
      <div class="card-head">
        <div><h3>Top clientes</h3><p>Mayor valor generado en el periodo</p></div>
        <button type="button" class="btn btn-ghost btn-sm" (click)="exportarClientes()"><span class="material-symbols-rounded">download</span> CSV</button>
      </div>
      <div class="table-wrap">
        <table class="data">
          <thead><tr><th>#</th><th>Cliente</th><th class="hide-sm">Email</th><th class="text-center">Visitas</th><th class="text-right">Gasto histórico</th><th>Segmento</th></tr></thead>
          <tbody>
            @for (c of topClientes(); track c.id; let i = $index) {
              <tr>
                <td class="muted">{{ i + 1 }}</td>
                <td class="cell-strong">{{ c.nombre }}</td>
                <td class="hide-sm muted">{{ c.email }}</td>
                <td class="text-center">{{ stats(c.id).visitas }}</td>
                <td class="text-right price">{{ soles(stats(c.id).gasto) }}</td>
                <td><span class="chip">{{ stats(c.id).segmento }}</span></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </section>
  `,
})
export class AdminReportesComponent {
  private readonly data = inject(DataService);
  private readonly toast = inject(ToastService);

  readonly soles = soles;
  readonly numero = numero;
  readonly fechaCorta = fechaCorta;
  readonly pagoColores = ['#c9a15b', '#7c8a7a', '#5f7f9e', '#8a6f9e'];

  readonly periodos = [
    { valor: '7d', label: '7 días' },
    { valor: 'mes', label: 'Este mes' },
    { valor: 'anterior', label: 'Mes anterior' },
    { valor: '90d', label: '90 días' },
  ];
  readonly periodo = signal('mes');
  readonly desde = signal(isoDate(new Date(new Date().getFullYear(), new Date().getMonth(), 1)));
  readonly hasta = signal(this.data.hoy());

  constructor() {
    this.ajustarRango();
  }

  setPeriodo(valor: string): void {
    this.periodo.set(valor);
    this.ajustarRango();
  }

  ajustarRango(): void {
    const hoy = this.data.hoy();
    const d = new Date(`${hoy}T00:00:00`);
    switch (this.periodo()) {
      case '7d':
        this.desde.set(isoDate(sumarDias(d, -6)));
        this.hasta.set(hoy);
        break;
      case 'mes':
        this.desde.set(isoDate(new Date(d.getFullYear(), d.getMonth(), 1)));
        this.hasta.set(hoy);
        break;
      case 'anterior': {
        const inicio = new Date(d.getFullYear(), d.getMonth() - 1, 1);
        const fin = new Date(d.getFullYear(), d.getMonth(), 0);
        this.desde.set(isoDate(inicio));
        this.hasta.set(isoDate(fin));
        break;
      }
      case '90d':
        this.desde.set(isoDate(sumarDias(d, -89)));
        this.hasta.set(hoy);
        break;
    }
  }

  readonly rangoLabel = computed(() => `${fechaCorta(this.desde())} — ${fechaCorta(this.hasta())}`);
  readonly ingresos = computed(() => this.data.ingresosEnRango(this.desde(), this.hasta()));
  readonly ventas = computed(() => this.data.ventasEnRango(this.desde(), this.hasta()));
  readonly servicios = computed(() => this.data.serviciosCompletadosEnRango(this.desde(), this.hasta()));
  readonly citas = computed(() => this.servicios());
  readonly productos = computed(() =>
    this.ventas().flatMap((v) => v.items).filter((i) => i.tipo === 'producto').reduce((a, i) => a + i.cantidad, 0),
  );
  readonly ticket = computed(() => (this.ventas().length ? this.ingresos() / this.ventas().length : 0));
  readonly clientesAtendidos = computed(() => {
    const ids = new Set<string>();
    for (const v of this.ventas()) if (v.clienteId) ids.add(v.clienteId);
    for (const a of this.data.atenciones()) {
      const d = a.fin.slice(0, 10);
      if (a.clienteId && d >= this.desde() && d <= this.hasta()) ids.add(a.clienteId);
    }
    return ids.size;
  });
  readonly clientesNuevos = computed(
    () => this.data.clientes().filter((c) => c.fechaRegistro >= this.desde() && c.fechaRegistro <= this.hasta()).length,
  );
  readonly comisiones = computed(() =>
    this.data
      .comisiones()
      .filter((c) => c.fecha.slice(0, 10) >= this.desde() && c.fecha.slice(0, 10) <= this.hasta())
      .reduce((a, c) => a + c.monto, 0),
  );

  readonly serieDias = computed(() => {
    const labels: string[] = [];
    const data: number[] = [];
    const inicio = new Date(`${this.desde()}T00:00:00`);
    const fin = new Date(`${this.hasta()}T00:00:00`);
    const dias = Math.min(60, Math.max(1, Math.round((fin.getTime() - inicio.getTime()) / 86400000) + 1));
    for (let i = 0; i < dias; i++) {
      const d = sumarDias(inicio, i);
      const iso = isoDate(d);
      labels.push(d.toLocaleDateString('es-PE', { day: '2-digit', month: 'short' }));
      data.push(+this.data.ingresosEnRango(iso, iso).toFixed(2));
    }
    return { labels, data };
  });

  readonly topServ = computed(() => this.data.topServicios(this.desde(), this.hasta()));
  readonly servicioLabels = computed(() => this.topServ().map((s) => s.nombre));
  readonly servicioData = computed(() => this.topServ().map((s) => s.total));
  readonly ranking = computed(() => this.data.rankingBarberos(this.desde(), this.hasta()));
  readonly barberoLabels = computed(() => this.ranking().map((r) => this.data.barberoPorId(r.barberoId)?.nombre.split(' ')[0] ?? ''));
  readonly barberoData = computed(() => this.ranking().map((r) => +r.ingresos.toFixed(2)));
  readonly metodos = computed(() => this.data.ventasPorMetodo(this.desde(), this.hasta()));
  readonly metodoLabels = computed(() => this.metodos().map((m) => m.metodo));
  readonly metodoData = computed(() => this.metodos().map((m) => +m.total.toFixed(2)));

  readonly detalle = computed(() => {
    const rows: { fecha: string; ventas: number; servicios: number; productos: number; ingresos: number; ticket: number }[] = [];
    const inicio = new Date(`${this.desde()}T00:00:00`);
    const fin = new Date(`${this.hasta()}T00:00:00`);
    const dias = Math.min(90, Math.max(1, Math.round((fin.getTime() - inicio.getTime()) / 86400000) + 1));
    for (let i = dias - 1; i >= 0; i--) {
      const iso = isoDate(sumarDias(inicio, i));
      const ventas = this.data.ventasEnRango(iso, iso);
      const ingresos = ventas.reduce((a, v) => a + v.total, 0);
      if (!ventas.length) continue;
      rows.push({
        fecha: iso,
        ventas: ventas.length,
        servicios: this.data.serviciosCompletadosEnRango(iso, iso),
        productos: ventas.flatMap((v) => v.items).filter((x) => x.tipo === 'producto').reduce((a, x) => a + x.cantidad, 0),
        ingresos,
        ticket: ventas.length ? ingresos / ventas.length : 0,
      });
    }
    return rows;
  });

  readonly topClientes = computed(() =>
    [...this.data.clientes()]
      .sort((a, b) => this.data.statsCliente(b.id).gasto - this.data.statsCliente(a.id).gasto)
      .slice(0, 8),
  );

  stats(id: string) {
    return this.data.statsCliente(id);
  }

  private descargar(nombre: string, filas: (string | number)[][]): void {
    const csv = filas.map((f) => f.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nombre;
    a.click();
    URL.revokeObjectURL(url);
    this.toast.exito('Reporte exportado en CSV.');
  }

  exportarResumen(): void {
    this.descargar(`boveda-resumen-${this.desde()}_${this.hasta()}.csv`, [
      ['Métrica', 'Valor'],
      ['Periodo', this.rangoLabel()],
      ['Ingresos', this.ingresos().toFixed(2)],
      ['Ventas', this.ventas().length],
      ['Servicios completados', this.servicios()],
      ['Productos vendidos', this.productos()],
      ['Ticket promedio', this.ticket().toFixed(2)],
      ['Clientes atendidos', this.clientesAtendidos()],
      ['Clientes nuevos', this.clientesNuevos()],
      ['Comisiones', this.comisiones().toFixed(2)],
    ]);
  }

  exportarDetalle(): void {
    this.descargar(`boveda-detalle-${this.desde()}_${this.hasta()}.csv`, [
      ['Fecha', 'Ventas', 'Servicios', 'Productos', 'Ingresos', 'Ticket promedio'],
      ...this.detalle().map((d) => [d.fecha, d.ventas, d.servicios, d.productos, d.ingresos.toFixed(2), d.ticket.toFixed(2)]),
    ]);
  }

  exportarClientes(): void {
    this.descargar('boveda-top-clientes.csv', [
      ['Cliente', 'Email', 'Visitas', 'Gasto', 'Segmento'],
      ...this.topClientes().map((c) => {
        const s = this.stats(c.id);
        return [c.nombre, c.email, s.visitas, s.gasto.toFixed(2), s.segmento];
      }),
    ]);
  }
}
