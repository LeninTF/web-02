import { Component, computed, inject, signal } from '@angular/core';
import { DataService } from '../../core/services/data.service';
import { ToastService } from '../../core/services/toast.service';
import { MetodoPago, Venta } from '../../core/models';
import { isoDate } from '../../data/mock-data';
import { BadgeComponent } from '../../shared/components/badge';
import { EmptyStateComponent } from '../../shared/components/empty-state';
import { ModalComponent } from '../../shared/components/modal';
import { PageHeaderComponent } from '../../shared/components/page-header';
import { StatCardComponent } from '../../shared/components/stat-card';
import { fechaHora, horaDe, soles } from '../../shared/format';

@Component({
  selector: 'app-admin-ventas',
  imports: [PageHeaderComponent, ModalComponent, BadgeComponent, EmptyStateComponent, StatCardComponent],
  styleUrl: './ventas.scss',
  template: `
    <app-page-header titulo="Ventas" subtitulo="Historial de transacciones, ventas de mostrador y pagos.">
      <button type="button" class="btn btn-primary" (click)="abrirVenta()"><span class="material-symbols-rounded">point_of_sale</span> Registrar venta</button>
    </app-page-header>

    <div class="grid grid-4">
      <app-stat-card icon="payments" [value]="soles(totalPeriodo())" [sub]="rangoLabel()" label="Ingresos" accent="green" />
      <app-stat-card icon="receipt_long" [value]="ventasPeriodo().length + ''" sub="Transacciones" label="N° de ventas" accent="blue" />
      <app-stat-card icon="trending_up" [value]="soles(ticketPromedio())" sub="Promedio por venta" label="Ticket promedio" accent="gold" />
      <app-stat-card icon="account_balance_wallet" [value]="metodoTop()" sub="Método más usado" label="Método favorito" accent="violet" />
    </div>

    <section class="card mt-24">
      <div class="card-body">
        <div class="filters">
          <div class="field"><label>Desde</label><input type="date" [value]="desde()" (change)="desde.set($any($event.target).value)" /></div>
          <div class="field"><label>Hasta</label><input type="date" [value]="hasta()" (change)="hasta.set($any($event.target).value)" /></div>
          <div class="field"><label>Método</label>
            <select [value]="filtroMetodo()" (change)="filtroMetodo.set($any($event.target).value)">
              <option value="todos">Todos</option>
              @for (m of metodos; track m) { <option [value]="m">{{ m }}</option> }
            </select>
          </div>
          <div class="field"><label>Origen</label>
            <select [value]="filtroOrigen()" (change)="filtroOrigen.set($any($event.target).value)">
              <option value="todos">Todos</option>
              <option value="cita">Atención / cita</option>
              <option value="mostrador">Mostrador</option>
              <option value="walkin">Walk-in</option>
            </select>
          </div>
          <div class="field grow"><label>Buscar</label><input type="search" placeholder="Cliente o barbero…" [value]="busqueda()" (input)="busqueda.set($any($event.target).value)" /></div>
          <div class="row gap-8">
            <button type="button" class="btn btn-ghost btn-sm" (click)="preset('hoy')">Hoy</button>
            <button type="button" class="btn btn-ghost btn-sm" (click)="preset('mes')">Mes</button>
          </div>
        </div>
      </div>
      <div class="table-wrap">
        <table class="data">
          <thead><tr><th>Fecha</th><th>Cliente</th><th class="hide-sm">Barbero</th><th class="hide-md">Detalle</th><th>Método</th><th class="hide-sm">Origen</th><th class="text-right">Total</th><th></th></tr></thead>
          <tbody>
            @for (v of filtradas(); track v.id) {
              <tr>
                <td><div class="cell-stack"><strong>{{ horaDe(v.fecha) }}</strong><small class="muted">{{ fechaHora(v.fecha) }}</small></div></td>
                <td class="cell-strong">{{ v.clienteNombre }}</td>
                <td class="hide-sm">{{ v.barberoNombre }}</td>
                <td class="hide-md muted">{{ resumenItems(v) }}</td>
                <td><app-badge [estado]="v.metodoPago" [texto]="v.metodoPago" /></td>
                <td class="hide-sm"><app-badge [estado]="v.origen" [texto]="origenLabel(v.origen)" /></td>
                <td class="text-right price">{{ soles(v.total) }}</td>
                <td><button type="button" class="icon-btn" title="Ver detalle" (click)="detalle.set(v)"><span class="material-symbols-rounded">receipt_long</span></button></td>
              </tr>
            } @empty {
              <tr><td colspan="8"><app-empty-state icono="receipt_long" titulo="Sin ventas" mensaje="No hay ventas en el rango seleccionado." /></td></tr>
            }
          </tbody>
        </table>
      </div>
    </section>

    <app-modal [open]="modalVenta()" titulo="Registrar venta de mostrador" subtitulo="Agrega productos al carrito y confirma el pago." ancho="wide" (cerrar)="modalVenta.set(false)">
      <div class="form-grid">
        <div class="field"><label>Cliente</label>
          <select [value]="clienteId()" (change)="clienteId.set($any($event.target).value)">
            <option value="">Cliente mostrador</option>
            @for (c of data.clientes(); track c.id) { <option [value]="c.id">{{ c.nombre }}</option> }
          </select>
        </div>
        <div class="field"><label>Barbero (comisión)</label>
          <select [value]="barberoId()" (change)="barberoId.set($any($event.target).value)">
            <option value="">Sin barbero</option>
            @for (b of data.barberos().filter((x) => x.activo); track b.id) { <option [value]="b.id">{{ b.nombre }}</option> }
          </select>
        </div>
        <div class="field"><label>Método de pago</label>
          <select [value]="metodo()" (change)="metodo.set($any($event.target).value)">
            @for (m of metodos; track m) { <option [value]="m">{{ m }}</option> }
          </select>
        </div>
      </div>

      <p class="eyebrow mt-16">Productos</p>
      <div class="product-list">
        @for (p of data.productos().filter((x) => x.activo); track p.id) {
          <div class="product-row" [class.selected]="qty(p.id) > 0">
            <span class="material-symbols-rounded prod-ico">{{ p.icono }}</span>
            <div class="prod-info"><strong>{{ p.nombre }}</strong><small class="muted">{{ soles(p.precio) }} · stock {{ p.stock }}</small></div>
            <div class="qty">
              <button type="button" class="icon-btn" (click)="ajustar(p.id, -1)" [disabled]="qty(p.id) === 0"><span class="material-symbols-rounded">remove</span></button>
              <span>{{ qty(p.id) }}</span>
              <button type="button" class="icon-btn" (click)="ajustar(p.id, 1)" [disabled]="qty(p.id) >= p.stock"><span class="material-symbols-rounded">add</span></button>
            </div>
          </div>
        }
      </div>

      <div class="checkout-total">
        <span>Total a cobrar</span>
        <strong>{{ soles(totalVenta()) }}</strong>
      </div>

      <div modalFooter class="row end gap-8">
        <button type="button" class="btn btn-ghost" (click)="modalVenta.set(false)">Cancelar</button>
        <button type="button" class="btn btn-primary" (click)="registrar()" [disabled]="totalVenta() === 0">Confirmar venta</button>
      </div>
    </app-modal>

    <app-modal [open]="!!detalle()" titulo="Detalle de venta" subtitulo="Comprobante interno" [conFooter]="false" (cerrar)="detalle.set(null)">
      @if (detalle(); as v) {
        <div class="receipt">
          <div class="receipt-head">
            <div><strong>{{ v.clienteNombre }}</strong><small class="muted">{{ fechaHora(v.fecha) }}</small></div>
            <app-badge [estado]="v.metodoPago" [texto]="v.metodoPago" />
          </div>
          <table class="data receipt-table">
            <thead><tr><th>Ítem</th><th class="text-center">Cant.</th><th class="text-right">P. Unit.</th><th class="text-right">Subtotal</th></tr></thead>
            <tbody>
              @for (it of v.items; track it.refId + it.nombre) {
                <tr>
                  <td><span class="item-type">{{ it.tipo === 'servicio' ? 'Servicio' : 'Producto' }}</span>{{ it.nombre }}</td>
                  <td class="text-center">{{ it.cantidad }}</td>
                  <td class="text-right">{{ soles(it.precioUnit) }}</td>
                  <td class="text-right price">{{ soles(it.subtotal) }}</td>
                </tr>
              }
            </tbody>
          </table>
          <div class="receipt-total"><span>Total</span><strong>{{ soles(v.total) }}</strong></div>
          <p class="muted small">Atendido por {{ v.barberoNombre }} · {{ origenLabel(v.origen) }}</p>
        </div>
      }
    </app-modal>
  `,
})
export class AdminVentasComponent {
  readonly data = inject(DataService);
  private readonly toast = inject(ToastService);

  readonly soles = soles;
  readonly fechaHora = fechaHora;
  readonly horaDe = horaDe;
  readonly metodos: MetodoPago[] = ['Efectivo', 'Yape', 'Plin', 'Tarjeta'];

  private readonly hoyDate = new Date();
  readonly desde = signal(isoDate(new Date(this.hoyDate.getFullYear(), this.hoyDate.getMonth(), 1)));
  readonly hasta = signal(this.data.hoy());
  readonly filtroMetodo = signal('todos');
  readonly filtroOrigen = signal('todos');
  readonly busqueda = signal('');

  readonly modalVenta = signal(false);
  readonly detalle = signal<Venta | null>(null);
  readonly clienteId = signal('');
  readonly barberoId = signal('');
  readonly metodo = signal<MetodoPago>('Efectivo');
  readonly lineas = signal<{ productoId: string; cantidad: number }[]>([]);

  readonly rangoLabel = computed(() => `${this.desde()} — ${this.hasta()}`);

  readonly ventasPeriodo = computed(() => this.data.ventasEnRango(this.desde(), this.hasta()));
  readonly totalPeriodo = computed(() => this.ventasPeriodo().reduce((a, v) => a + v.total, 0));
  readonly ticketPromedio = computed(() =>
    this.ventasPeriodo().length ? this.totalPeriodo() / this.ventasPeriodo().length : 0,
  );
  readonly metodoTop = computed(() => {
    const m = this.data.ventasPorMetodo(this.desde(), this.hasta()).sort((a, b) => b.total - a.total);
    return m[0]?.metodo ?? '—';
  });

  readonly filtradas = computed(() => {
    const met = this.filtroMetodo();
    const ori = this.filtroOrigen();
    const q = this.busqueda().trim().toLowerCase();
    return this.ventasPeriodo()
      .filter((v) => met === 'todos' || v.metodoPago === met)
      .filter((v) => ori === 'todos' || v.origen === ori)
      .filter((v) => !q || `${v.clienteNombre} ${v.barberoNombre}`.toLowerCase().includes(q))
      .sort((a, b) => b.fecha.localeCompare(a.fecha));
  });

  readonly totalVenta = computed(() =>
    this.lineas().reduce((a, l) => {
      const p = this.data.productoPorId(l.productoId);
      return a + (p ? p.precio * l.cantidad : 0);
    }, 0),
  );

  qty(id: string): number {
    return this.lineas().find((l) => l.productoId === id)?.cantidad ?? 0;
  }

  ajustar(id: string, delta: number): void {
    this.lineas.update((list) => {
      const actual = list.find((l) => l.productoId === id);
      const nueva = Math.max(0, (actual?.cantidad ?? 0) + delta);
      const resto = list.filter((l) => l.productoId !== id);
      return nueva > 0 ? [...resto, { productoId: id, cantidad: nueva }] : resto;
    });
  }

  preset(tipo: 'hoy' | 'mes'): void {
    const hoy = this.data.hoy();
    if (tipo === 'hoy') {
      this.desde.set(hoy);
      this.hasta.set(hoy);
    } else {
      const d = new Date(`${hoy}T00:00:00`);
      this.desde.set(isoDate(new Date(d.getFullYear(), d.getMonth(), 1)));
      this.hasta.set(hoy);
    }
  }

  abrirVenta(): void {
    this.clienteId.set('');
    this.barberoId.set('');
    this.metodo.set('Efectivo');
    this.lineas.set([]);
    this.modalVenta.set(true);
  }

  registrar(): void {
    const productos = this.lineas().filter((l) => l.cantidad > 0);
    if (!productos.length) {
      this.toast.error('Agrega al menos un producto.');
      return;
    }
    for (const l of productos) {
      const p = this.data.productoPorId(l.productoId);
      if (p && l.cantidad > p.stock) {
        this.toast.error(`Stock insuficiente de ${p.nombre}.`);
        return;
      }
    }
    this.data.registrarVenta({
      clienteId: this.clienteId() || undefined,
      barberoId: this.barberoId() || undefined,
      productos,
      metodoPago: this.metodo(),
    });
    this.toast.exito('Venta registrada correctamente.');
    this.modalVenta.set(false);
  }

  resumenItems(v: Venta): string {
    return v.items.map((i) => `${i.cantidad}× ${i.nombre}`).join(', ');
  }
  origenLabel(origen: Venta['origen']): string {
    return origen === 'cita' ? 'Atención' : origen === 'walkin' ? 'Walk-in' : 'Mostrador';
  }
}
