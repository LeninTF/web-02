import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { DataService } from '../../core/services/data.service';
import { ToastService } from '../../core/services/toast.service';
import { Producto } from '../../core/models';
import { BadgeComponent } from '../../shared/components/badge';
import { EmptyStateComponent } from '../../shared/components/empty-state';
import { ModalComponent } from '../../shared/components/modal';
import { PageHeaderComponent } from '../../shared/components/page-header';
import { StatCardComponent } from '../../shared/components/stat-card';
import { fechaHora, numero, soles } from '../../shared/format';

@Component({
  selector: 'app-admin-inventario',
  imports: [ReactiveFormsModule, PageHeaderComponent, ModalComponent, BadgeComponent, EmptyStateComponent, StatCardComponent],
  styleUrl: './inventario.scss',
  template: `
    <app-page-header titulo="Inventario" subtitulo="Stock, productos, movimientos y alertas de reposición.">
      <button type="button" class="btn btn-primary" (click)="abrirNuevo()"><span class="material-symbols-rounded">add</span> Nuevo producto</button>
    </app-page-header>

    <div class="grid grid-4">
      <app-stat-card icon="inventory_2" [value]="data.productos().length + ''" sub="En catálogo" label="Productos" accent="blue" />
      <app-stat-card icon="account_balance" [value]="soles(valorInventario())" sub="Stock valorizado al costo" label="Valor inventario" accent="gold" />
      <app-stat-card icon="warning" [value]="bajoStock().length + ''" sub="En o por debajo del mínimo" label="Bajo stock" accent="red" />
      <app-stat-card icon="block" [value]="agotados() + ''" sub="Sin unidades" label="Agotados" accent="violet" />
    </div>

    <div class="split mt-24">
      <section class="card">
        <div class="card-head">
          <div><h3>Productos</h3><p>Control de existencias</p></div>
          <div class="field" style="margin:0;min-width:180px"><input type="search" placeholder="Buscar producto…" [value]="busqueda()" (input)="busqueda.set($any($event.target).value)" /></div>
        </div>
        <div class="table-wrap">
          <table class="data">
            <thead><tr><th>Producto</th><th class="hide-md">SKU</th><th class="text-right">Precio</th><th>Stock</th><th>Estado</th><th class="text-right">Acciones</th></tr></thead>
            <tbody>
              @for (p of filtrados(); track p.id) {
                <tr>
                  <td>
                    <div class="prod-cell">
                      <span class="prod-ico"><span class="material-symbols-rounded">{{ p.icono }}</span></span>
                      <div class="cell-stack"><strong>{{ p.nombre }}</strong><small class="muted">{{ p.categoria }}</small></div>
                    </div>
                  </td>
                  <td class="hide-md muted">{{ p.sku }}</td>
                  <td class="text-right price">{{ soles(p.precio) }}</td>
                  <td>
                    <div class="stock-cell" [class.low]="p.stock <= p.stockMinimo" [class.out]="p.stock === 0">
                      <strong>{{ p.stock }}</strong><small class="muted">/ mín {{ p.stockMinimo }}</small>
                    </div>
                  </td>
                  <td><app-badge [estado]="p.stock === 0 ? 'inactivo' : p.stock <= p.stockMinimo ? 'pendiente' : 'activo'" [texto]="p.stock === 0 ? 'Agotado' : p.stock <= p.stockMinimo ? 'Bajo' : 'Óptimo'" /></td>
                  <td>
                    <div class="row-actions">
                      <button type="button" class="icon-btn" title="Movimiento" (click)="abrirMovimiento(p)"><span class="material-symbols-rounded">swap_vert</span></button>
                      <button type="button" class="icon-btn" title="Editar" (click)="abrirEditar(p)"><span class="material-symbols-rounded">edit</span></button>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="6"><app-empty-state icono="inventory_2" titulo="Sin productos" mensaje="No se encontraron productos." /></td></tr>
              }
            </tbody>
          </table>
        </div>
      </section>

      <section class="card">
        <div class="card-head"><div><h3>Movimientos recientes</h3><p>Entradas, salidas y ajustes</p></div></div>
        <div class="card-body movements">
          @for (m of movimientos(); track m.id) {
            <div class="mov-row">
              <span class="mov-ico" [class.in]="m.tipo === 'entrada'" [class.out]="m.tipo === 'salida'" [class.adj]="m.tipo === 'ajuste'">
                <span class="material-symbols-rounded">{{ m.tipo === 'entrada' ? 'add' : m.tipo === 'salida' ? 'remove' : 'tune' }}</span>
              </span>
              <div class="mov-info">
                <strong>{{ productoNombre(m.productoId) }}</strong>
                <small class="muted">{{ m.motivo }}</small>
              </div>
              <div class="mov-meta">
                <strong [class.pos]="m.tipo === 'entrada'" [class.neg]="m.tipo === 'salida'">{{ m.tipo === 'salida' ? '−' : m.tipo === 'entrada' ? '+' : '=' }}{{ m.cantidad }}</strong>
                <small class="muted">{{ fechaHora(m.fecha) }}</small>
              </div>
            </div>
          } @empty {
            <p class="muted text-center">Sin movimientos registrados.</p>
          }
        </div>
      </section>
    </div>

    <app-modal [open]="modalForm()" [titulo]="editando() ? 'Editar producto' : 'Nuevo producto'" subtitulo="Datos del producto y niveles de stock." (cerrar)="modalForm.set(false)">
      <form [formGroup]="form" class="form-grid" (ngSubmit)="guardar()">
        <div class="field full"><label>Nombre</label><input type="text" formControlName="nombre" placeholder="Ej. Cera Mate Premium" /></div>
        <div class="field"><label>SKU</label><input type="text" formControlName="sku" placeholder="BOV-CER-001" /></div>
        <div class="field"><label>Categoría</label>
          <select formControlName="categoria">
            @for (c of categorias; track c) { <option [value]="c">{{ c }}</option> }
          </select>
        </div>
        <div class="field"><label>Precio venta (S/)</label><input type="number" min="0" formControlName="precio" /></div>
        <div class="field"><label>Costo (S/)</label><input type="number" min="0" formControlName="costo" /></div>
        <div class="field"><label>Stock actual</label><input type="number" min="0" formControlName="stock" /></div>
        <div class="field"><label>Stock mínimo</label><input type="number" min="0" formControlName="stockMinimo" /></div>
        <div class="field"><label>Icono</label>
          <select formControlName="icono">
            @for (i of iconos; track i) { <option [value]="i">{{ i }}</option> }
          </select>
        </div>
        <div class="field" style="align-self:end"><label class="check-inline"><input type="checkbox" formControlName="activo" /> Producto activo</label></div>
      </form>
      <div modalFooter class="row end gap-8">
        <button type="button" class="btn btn-ghost" (click)="modalForm.set(false)">Cancelar</button>
        <button type="button" class="btn btn-primary" (click)="guardar()">{{ editando() ? 'Guardar cambios' : 'Crear producto' }}</button>
      </div>
    </app-modal>

    <app-modal [open]="!!movProducto()" titulo="Registrar movimiento" [subtitulo]="movProducto()?.nombre ?? ''" (cerrar)="movProducto.set(null)">
      @if (movProducto(); as p) {
        <div class="mov-current">
          <span>Stock actual</span><strong>{{ p.stock }} unidades</strong>
        </div>
        <div class="form-grid">
          <div class="field"><label>Tipo</label>
            <select [value]="movTipo()" (change)="movTipo.set($any($event.target).value)">
              <option value="entrada">Entrada</option>
              <option value="salida">Salida</option>
              <option value="ajuste">Ajuste (fijar stock)</option>
            </select>
          </div>
          <div class="field"><label>Cantidad</label><input type="number" min="1" [value]="movCantidad()" (input)="movCantidad.set(+$any($event.target).value)" /></div>
          <div class="field full"><label>Motivo</label><input type="text" [value]="movMotivo()" (input)="movMotivo.set($any($event.target).value)" placeholder="Compra a proveedor, merma, inventario…" /></div>
        </div>
      }
      <div modalFooter class="row end gap-8">
        <button type="button" class="btn btn-ghost" (click)="movProducto.set(null)">Cancelar</button>
        <button type="button" class="btn btn-primary" (click)="guardarMovimiento()">Registrar</button>
      </div>
    </app-modal>
  `,
})
export class AdminInventarioComponent {
  readonly data = inject(DataService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly soles = soles;
  readonly numero = numero;
  readonly fechaHora = fechaHora;
  readonly categorias = ['Cera', 'Shampoo', 'Aceite', 'Pomada', 'Kit', 'Accesorio'];
  readonly iconos = ['inventory_2', 'spa', 'sanitizer', 'water_drop', 'brush', 'content_cut', 'local_mall'];

  readonly busqueda = signal('');
  readonly modalForm = signal(false);
  readonly editando = signal<Producto | null>(null);

  readonly movProducto = signal<Producto | null>(null);
  readonly movTipo = signal<'entrada' | 'salida' | 'ajuste'>('entrada');
  readonly movCantidad = signal(1);
  readonly movMotivo = signal('');

  readonly form = this.fb.group({
    nombre: [''],
    sku: [''],
    categoria: ['Cera'],
    precio: [0],
    costo: [0],
    stock: [0],
    stockMinimo: [3],
    icono: ['inventory_2'],
    activo: [true],
  });

  readonly bajoStock = computed(() => this.data.productosBajoStock());
  readonly agotados = computed(() => this.data.productos().filter((p) => p.stock === 0).length);
  readonly valorInventario = computed(() =>
    this.data.productos().reduce((a, p) => a + p.stock * p.costo, 0),
  );
  readonly filtrados = computed(() => {
    const q = this.busqueda().trim().toLowerCase();
    return this.data
      .productos()
      .filter((p) => !q || `${p.nombre} ${p.sku} ${p.categoria}`.toLowerCase().includes(q))
      .sort((a, b) => a.stock - b.stock);
  });
  readonly movimientos = computed(() => [...this.data.movimientosStock()].sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 12));

  productoNombre(id: string): string {
    return this.data.productoPorId(id)?.nombre ?? 'Producto';
  }

  abrirNuevo(): void {
    this.editando.set(null);
    this.form.reset({
      nombre: '', sku: '', categoria: 'Cera', precio: 0, costo: 0,
      stock: 0, stockMinimo: 3, icono: 'inventory_2', activo: true,
    });
    this.modalForm.set(true);
  }

  abrirEditar(p: Producto): void {
    this.editando.set(p);
    this.form.reset({
      nombre: p.nombre, sku: p.sku, categoria: p.categoria, precio: p.precio, costo: p.costo,
      stock: p.stock, stockMinimo: p.stockMinimo, icono: p.icono, activo: p.activo,
    });
    this.modalForm.set(true);
  }

  guardar(): void {
    const v = this.form.getRawValue();
    if (!v.nombre?.trim()) {
      this.toast.error('El nombre del producto es obligatorio.');
      return;
    }
    const actual = this.editando();
    const producto: Producto = {
      id: actual?.id ?? '',
      nombre: v.nombre.trim(),
      sku: v.sku?.trim() || `BOV-${Date.now().toString(36).toUpperCase().slice(-5)}`,
      categoria: v.categoria ?? 'Cera',
      precio: Number(v.precio) || 0,
      costo: Number(v.costo) || 0,
      stock: Number(v.stock) || 0,
      stockMinimo: Number(v.stockMinimo) || 0,
      activo: !!v.activo,
      icono: v.icono ?? 'inventory_2',
    };
    this.data.guardarProducto(producto);
    this.toast.exito(actual ? 'Producto actualizado.' : 'Producto creado.');
    this.modalForm.set(false);
  }

  abrirMovimiento(p: Producto): void {
    this.movProducto.set(p);
    this.movTipo.set('entrada');
    this.movCantidad.set(1);
    this.movMotivo.set('');
  }

  guardarMovimiento(): void {
    const p = this.movProducto();
    if (!p) return;
    const cantidad = Math.max(1, Math.floor(this.movCantidad() || 0));
    if (!this.movMotivo().trim()) {
      this.toast.error('Indica el motivo del movimiento.');
      return;
    }
    this.data.registrarMovimientoStock(p.id, this.movTipo(), cantidad, this.movMotivo().trim());
    this.toast.exito('Movimiento registrado.');
    this.movProducto.set(null);
  }
}
