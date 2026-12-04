import { Component, computed, inject, signal } from '@angular/core';
import { DataService } from '../../core/services/data.service';
import { ToastService } from '../../core/services/toast.service';
import { BadgeComponent } from '../../shared/components/badge';
import { EmptyStateComponent } from '../../shared/components/empty-state';
import { PageHeaderComponent } from '../../shared/components/page-header';
import { StatCardComponent } from '../../shared/components/stat-card';
import { fechaCorta, iniciales, soles } from '../../shared/format';

@Component({
  selector: 'app-admin-comisiones',
  imports: [PageHeaderComponent, BadgeComponent, EmptyStateComponent, StatCardComponent],
  styleUrl: './comisiones.scss',
  template: `
    <app-page-header titulo="Comisiones" subtitulo="Liquidación de comisiones por barbero y control de pagos.">
      <div class="chips">
        @for (p of periodos; track p.valor) {
          <button type="button" class="chip" [class.active]="periodo() === p.valor" (click)="periodo.set(p.valor)">{{ p.label }}</button>
        }
      </div>
    </app-page-header>

    <div class="grid grid-4">
      <app-stat-card icon="receipt_long" [value]="soles(totalGenerado())" sub="Periodo seleccionado" label="Comisión generada" accent="gold" />
      <app-stat-card icon="pending_actions" [value]="soles(totalPendiente())" sub="Aún no liquidada" label="Pendiente" accent="red" />
      <app-stat-card icon="task_alt" [value]="soles(totalLiquidado())" sub="Ya pagada" label="Liquidada" accent="green" />
      <app-stat-card icon="group" [value]="conPendiente() + ''" sub="Barberos con saldo" label="Por liquidar" accent="violet" />
    </div>

    <div class="grid grid-3 mt-24">
      @for (r of resumenBarberos(); track r.barberoId) {
        <section class="card commission-card">
          <div class="card-body">
            <div class="row between">
              <div class="row gap-10">
                <span class="avatar avatar-sm" [style.background]="barberoColor(r.barberoId)">{{ iniciales(barberoNombre(r.barberoId)) }}</span>
                <div><strong class="c-name">{{ barberoNombre(r.barberoId) }}</strong><p class="muted small">{{ barberoPct(r.barberoId) }}% comisión</p></div>
              </div>
              @if (r.pendiente > 0) { <span class="dot-pending"></span> }
            </div>
            <div class="c-stats">
              <div><small>Pendiente</small><strong [class.pend]="r.pendiente > 0">{{ soles(r.pendiente) }}</strong></div>
              <div><small>Liquidado</small><strong class="ok">{{ soles(r.liquidado) }}</strong></div>
              <div><small>Generado</small><strong>{{ soles(r.pendiente + r.liquidado) }}</strong></div>
            </div>
            <button type="button" class="btn btn-outline btn-sm full" [disabled]="r.pendiente === 0" (click)="liquidar(r.barberoId)">
              <span class="material-symbols-rounded">payments</span>
              {{ r.pendiente > 0 ? 'Liquidar ' + soles(r.pendiente) : 'Sin pendientes' }}
            </button>
          </div>
        </section>
      }
    </div>

    <section class="card mt-24">
      <div class="card-head">
        <div><h3>Detalle de comisiones</h3><p>{{ rangoLabel() }}</p></div>
        <div class="filters">
          <div class="field"><label>Barbero</label>
            <select [value]="filtroBarbero()" (change)="filtroBarbero.set($any($event.target).value)">
              <option value="todos">Todos</option>
              @for (b of data.barberos(); track b.id) { <option [value]="b.id">{{ b.nombre }}</option> }
            </select>
          </div>
          <div class="field"><label>Estado</label>
            <select [value]="filtroEstado()" (change)="filtroEstado.set($any($event.target).value)">
              <option value="todas">Todas</option>
              <option value="pendiente">Pendiente</option>
              <option value="liquidada">Liquidada</option>
            </select>
          </div>
          <button type="button" class="btn btn-primary btn-sm" [disabled]="totalPendiente() === 0" (click)="liquidarTodo()">Liquidar todo</button>
        </div>
      </div>
      <div class="table-wrap">
        <table class="data">
          <thead><tr><th>Fecha</th><th>Barbero</th><th class="hide-sm">Origen</th><th class="text-right">Base</th><th>%</th><th class="text-right">Comisión</th><th>Estado</th><th></th></tr></thead>
          <tbody>
            @for (c of filtradas(); track c.id) {
              <tr>
                <td>{{ fechaCorta(c.fecha) }}</td>
                <td class="cell-strong">{{ barberoNombre(c.barberoId) }}</td>
                <td class="hide-sm muted">{{ c.atencionId ? 'Atención' : c.ventaId ? 'Producto' : '—' }}</td>
                <td class="text-right">{{ soles(c.base) }}</td>
                <td><span class="pct">{{ c.pct }}%</span></td>
                <td class="text-right price">{{ soles(c.monto) }}</td>
                <td><app-badge [estado]="c.estado" /></td>
                <td>
                  @if (c.estado === 'pendiente') {
                    <button type="button" class="icon-btn" title="Liquidar" (click)="liquidar(c.barberoId)"><span class="material-symbols-rounded">done_all</span></button>
                  }
                </td>
              </tr>
            } @empty {
              <tr><td colspan="8"><app-empty-state icono="payments" titulo="Sin comisiones" mensaje="No hay comisiones en el periodo." /></td></tr>
            }
          </tbody>
        </table>
      </div>
    </section>
  `,
})
export class AdminComisionesComponent {
  readonly data = inject(DataService);
  private readonly toast = inject(ToastService);

  readonly soles = soles;
  readonly fechaCorta = fechaCorta;
  readonly iniciales = iniciales;

  readonly periodos = [
    { valor: 'mes', label: 'Este mes' },
    { valor: 'anterior', label: 'Mes anterior' },
    { valor: 'todo', label: 'Histórico' },
  ];
  readonly periodo = signal('mes');
  readonly filtroBarbero = signal('todos');
  readonly filtroEstado = signal('todas');

  private readonly prefijo = computed(() => {
    const d = new Date(`${this.data.hoy()}T00:00:00`);
    if (this.periodo() === 'todo') return '';
    if (this.periodo() === 'anterior') {
      const ant = new Date(d.getFullYear(), d.getMonth() - 1, 1);
      return `${ant.getFullYear()}-${`${ant.getMonth() + 1}`.padStart(2, '0')}`;
    }
    return `${d.getFullYear()}-${`${d.getMonth() + 1}`.padStart(2, '0')}`;
  });

  readonly rangoLabel = computed(() => {
    if (this.periodo() === 'todo') return 'Todo el historial';
    return this.prefijo();
  });

  readonly comisionesPeriodo = computed(() => {
    const p = this.prefijo();
    return this.data.comisiones().filter((c) => !p || c.fecha.slice(0, 7) === p);
  });

  readonly totalGenerado = computed(() => this.comisionesPeriodo().reduce((a, c) => a + c.monto, 0));
  readonly totalPendiente = computed(() =>
    this.comisionesPeriodo().filter((c) => c.estado === 'pendiente').reduce((a, c) => a + c.monto, 0),
  );
  readonly totalLiquidado = computed(() =>
    this.comisionesPeriodo().filter((c) => c.estado === 'liquidada').reduce((a, c) => a + c.monto, 0),
  );
  readonly conPendiente = computed(() => this.resumenBarberos().filter((r) => r.pendiente > 0).length);

  readonly resumenBarberos = computed(() =>
    this.data.barberos().map((b) => {
      const propias = this.comisionesPeriodo().filter((c) => c.barberoId === b.id);
      return {
        barberoId: b.id,
        pendiente: propias.filter((c) => c.estado === 'pendiente').reduce((a, c) => a + c.monto, 0),
        liquidado: propias.filter((c) => c.estado === 'liquidada').reduce((a, c) => a + c.monto, 0),
      };
    }),
  );

  readonly filtradas = computed(() => {
    const b = this.filtroBarbero();
    const e = this.filtroEstado();
    return this.comisionesPeriodo()
      .filter((c) => b === 'todos' || c.barberoId === b)
      .filter((c) => e === 'todas' || c.estado === e)
      .sort((a, b2) => b2.fecha.localeCompare(a.fecha));
  });

  barberoNombre(id: string): string {
    return this.data.barberoPorId(id)?.nombre ?? 'Barbero';
  }
  barberoColor(id: string): string {
    return this.data.barberoPorId(id)?.color ?? '#7c8a7a';
  }
  barberoPct(id: string): number {
    return this.data.barberoPorId(id)?.comisionPct ?? 0;
  }

  liquidar(barberoId: string): void {
    this.data.liquidarComisiones(barberoId);
    this.toast.exito(`Comisiones de ${this.barberoNombre(barberoId)} liquidadas.`);
  }

  liquidarTodo(): void {
    for (const b of this.data.barberos()) this.data.liquidarComisiones(b.id);
    this.toast.exito('Todas las comisiones pendientes fueron liquidadas.');
  }
}
