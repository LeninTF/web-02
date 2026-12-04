import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Atencion, MetodoPago } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { DataService } from '../../core/services/data.service';
import { ToastService } from '../../core/services/toast.service';
import { BadgeComponent } from '../../shared/components/badge';
import { EmptyStateComponent } from '../../shared/components/empty-state';
import { PageHeaderComponent } from '../../shared/components/page-header';
import { fechaConDia, iniciales, soles } from '../../shared/format';

interface LineaProducto {
  productoId: string;
  cantidad: number;
}

@Component({
  selector: 'app-barbero-atencion',
  imports: [RouterLink, PageHeaderComponent, BadgeComponent, EmptyStateComponent],
  styleUrl: './atencion.scss',
  template: `
    <app-page-header titulo="Atención de clientes" subtitulo="Registra la atención, productos vendidos y el cobro." />

    @if (completada(); as a) {
      <section class="card success">
        <div class="card-body text-center">
          <span class="material-symbols-rounded big-check">check_circle</span>
          <h2>Atención registrada</h2>
          <p class="muted">Se actualizaron las ventas, comisiones y puntos del cliente.</p>
          <div class="success-grid">
            <div><small>Cliente</small><strong>{{ a.clienteNombre }}</strong></div>
            <div><small>Servicio</small><strong>{{ a.servicioNombre }}</strong></div>
            <div><small>Total cobrado</small><strong class="price">{{ soles(a.importeTotal) }}</strong></div>
            <div><small>Comisión generada</small><strong class="ok">{{ soles(a.comisionMonto) }} ({{ a.comisionPct }}%)</strong></div>
            <div><small>Método de pago</small><strong>{{ a.metodoPago }}</strong></div>
            <div><small>Canal</small><strong>{{ a.canal === 'walkin' ? 'Walk-in' : 'Reserva' }}</strong></div>
          </div>
          <div class="row wrap" style="justify-content:center;margin-top:18px">
            <button type="button" class="btn btn-primary" (click)="reiniciar()">
              <span class="material-symbols-rounded">add</span> Nueva atención
            </button>
            <a routerLink="/barbero/ganancias" class="btn btn-outline">Ver ganancias</a>
          </div>
        </div>
      </section>
    } @else {
      <div class="mode-tabs">
        <button type="button" class="mode" [class.active]="modo() === 'cita'" (click)="cambiarModo('cita')">
          <span class="material-symbols-rounded">event_available</span>
          <div><strong>Atención con reserva</strong><small>Citas agendadas para hoy</small></div>
        </button>
        <button type="button" class="mode" [class.active]="modo() === 'walkin'" (click)="cambiarModo('walkin')">
          <span class="material-symbols-rounded">directions_walk</span>
          <div><strong>Atención walk-in</strong><small>Cliente sin reserva previa</small></div>
        </button>
      </div>

      <div class="atencion-layout">
        <section class="card">
          @if (modo() === 'cita' && !cita()) {
            <div class="card-head">
              <div><h3>Citas de hoy</h3><p>Selecciona una cita para atender</p></div>
              <span class="muted small">{{ citasDisponibles().length }} pendientes</span>
            </div>
            @if (citasDisponibles().length) {
              <div class="card-body cita-list">
                @for (c of citasDisponibles(); track c.id) {
                  <button type="button" class="cita-pick" (click)="seleccionarCita(c.id)">
                    <span class="cita-hora">{{ c.hora }}</span>
                    <span class="avatar avatar-sm" [style.background]="avatarColor(c.clienteId)">{{ iniciales(cliente(c.clienteId)) }}</span>
                    <span class="cita-info">
                      <strong>{{ cliente(c.clienteId) }}</strong>
                      <small>{{ servicio(c.servicioId) }} · {{ c.duracionMin }} min</small>
                    </span>
                    <app-badge [estado]="c.estado" />
                    <span class="material-symbols-rounded">chevron_right</span>
                  </button>
                }
              </div>
            } @else {
              <app-empty-state icono="event_available" titulo="No hay citas pendientes" mensaje="Todas las citas de hoy fueron atendidas. Registra un walk-in si llega un cliente sin reserva.">
                <button type="button" class="btn btn-primary btn-sm mt-8" (click)="cambiarModo('walkin')">Registrar walk-in</button>
              </app-empty-state>
            }
          } @else {
            <div class="card-head">
              <div>
                <h3>{{ modo() === 'cita' ? 'Detalle de la atención' : 'Nueva atención walk-in' }}</h3>
                <p>{{ modo() === 'cita' ? 'Cita seleccionada' : 'Cliente sin reserva previa' }}</p>
              </div>
              @if (modo() === 'cita') {
                <button type="button" class="btn btn-ghost btn-sm" (click)="deseleccionar()">
                  <span class="material-symbols-rounded">arrow_back</span> Cambiar cita
                </button>
              }
            </div>
            <div class="card-body">
              @if (modo() === 'cita' && cita(); as c) {
                <div class="selected-cita">
                  <span class="avatar" [style.background]="avatarColor(c.clienteId)">{{ iniciales(cliente(c.clienteId)) }}</span>
                  <div>
                    <strong>{{ cliente(c.clienteId) }}</strong>
                    <p class="muted small">{{ c.hora }} · {{ servicio(c.servicioId) }} · {{ soles(c.precio) }}</p>
                  </div>
                  <app-badge [estado]="c.estado" />
                </div>
              } @else {
                <div class="form-grid">
                  <div class="field">
                    <label for="walkin">Nombre del cliente walk-in</label>
                    <input id="walkin" [value]="walkInNombre()" (input)="walkInNombre.set($any($event.target).value)" placeholder="Ej. Cliente sin reserva" />
                  </div>
                  <div class="field">
                    <label for="clienteReg">O vincular cliente registrado</label>
                    <select id="clienteReg" [value]="walkInClienteId()" (change)="vincularCliente($any($event.target).value)">
                      <option value="">— Cliente no registrado —</option>
                      @for (cl of clientes(); track cl.id) {
                        <option [value]="cl.id">{{ cl.nombre }}</option>
                      }
                    </select>
                  </div>
                </div>
                <div class="field">
                  <label for="servicio">Servicio</label>
                  <select id="servicio" [value]="servicioActualId()" (change)="walkInServicioId.set($any($event.target).value)">
                    @for (s of serviciosBarbero(); track s.id) {
                      <option [value]="s.id">{{ s.nombre }} · {{ s.duracionMin }} min · {{ soles(s.precio) }}</option>
                    }
                  </select>
                </div>
              }

              <hr class="divider" />
              <div class="row-between">
                <strong class="section-label">Productos vendidos</strong>
                <span class="muted small">{{ lineas().length }} agregados</span>
              </div>

              @if (lineas().length) {
                <div class="lines">
                  @for (l of lineas(); track l.productoId) {
                    <div class="line">
                      <div class="line-info">
                        <strong>{{ productoNombre(l.productoId) }}</strong>
                        <small class="muted">{{ soles(productoPrecio(l.productoId)) }} c/u · stock {{ productoStock(l.productoId) }}</small>
                      </div>
                      <div class="qty">
                        <button type="button" class="icon-btn" (click)="cambiarCantidad(l.productoId, -1)"><span class="material-symbols-rounded">remove</span></button>
                        <span>{{ l.cantidad }}</span>
                        <button type="button" class="icon-btn" (click)="cambiarCantidad(l.productoId, 1)"><span class="material-symbols-rounded">add</span></button>
                      </div>
                      <strong class="line-total">{{ soles(productoPrecio(l.productoId) * l.cantidad) }}</strong>
                    </div>
                  }
                </div>
              }

              <div class="product-picker">
                @for (p of productos(); track p.id) {
                  <button type="button" class="product-chip" [disabled]="p.stock <= cantidadDe(p.id)" (click)="agregarProducto(p.id)">
                    <span class="material-symbols-rounded">{{ p.icono }}</span>
                    <span class="pc-name">{{ p.nombre }}</span>
                    <span class="pc-price">{{ soles(p.precio) }}</span>
                    @if (p.stock <= p.stockMinimo) {
                      <span class="low">Bajo</span>
                    }
                  </button>
                }
              </div>

              <div class="form-grid mt-16">
                <div class="field">
                  <label for="metodo">Método de pago</label>
                  <select id="metodo" [value]="metodo()" (change)="metodo.set($any($event.target).value)">
                    <option value="Efectivo">Efectivo</option>
                    <option value="Yape">Yape</option>
                    <option value="Plin">Plin</option>
                    <option value="Tarjeta">Tarjeta</option>
                  </select>
                </div>
                <div class="field">
                  <label>&nbsp;</label>
                  <div class="hint pt">Pago simulado · no se procesa dinero real.</div>
                </div>
              </div>
              <div class="field">
                <label for="notas">Observaciones de la atención</label>
                <textarea id="notas" [value]="notas()" (input)="notas.set($any($event.target).value)" placeholder="Detalles del servicio, preferencias del cliente..."></textarea>
              </div>
            </div>
          }
        </section>

        <aside class="card summary">
          <div class="card-body">
            <p class="eyebrow">Resumen de cobro</p>
            @if (servicioActual(); as s) {
              <div class="sum-service">
                <strong>{{ s.nombre }}</strong>
                <span>{{ soles(s.precio) }}</span>
              </div>
            } @else {
              <p class="muted small">Selecciona una cita o servicio.</p>
            }
            <hr class="divider" />
            <div class="sum-line"><span>Servicio</span><strong>{{ soles(servicioActual()?.precio ?? 0) }}</strong></div>
            <div class="sum-line"><span>Productos</span><strong>{{ soles(importeProductos()) }}</strong></div>
            <div class="sum-line total"><span>Total</span><strong class="price">{{ soles(importeTotal()) }}</strong></div>
            <div class="commission-box">
              <span class="material-symbols-rounded">payments</span>
              <div>
                <small>Tu comisión ({{ comisionPct() }}%)</small>
                <strong>{{ soles(comisionPreview()) }}</strong>
              </div>
            </div>
            <button type="button" class="btn btn-primary btn-block btn-lg mt-16" [disabled]="!puedeConfirmar()" (click)="confirmar()">
              <span class="material-symbols-rounded">task_alt</span> Confirmar atención
            </button>
            @if (!puedeConfirmar()) {
              <p class="hint text-center mt-8">{{ mensajePendiente() }}</p>
            }
          </div>
        </aside>
      </div>
    }
  `,
})
export class BarberoAtencionComponent {
  private readonly data = inject(DataService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly route = inject(ActivatedRoute);

  readonly soles = soles;
  readonly iniciales = iniciales;
  readonly fechaConDia = fechaConDia;

  readonly modo = signal<'cita' | 'walkin'>('cita');
  readonly citaSeleccionadaId = signal<string | null>(null);
  readonly walkInNombre = signal('');
  readonly walkInClienteId = signal('');
  readonly walkInServicioId = signal('');
  readonly lineas = signal<LineaProducto[]>([]);
  readonly metodo = signal<MetodoPago>('Efectivo');
  readonly notas = signal('');
  readonly completada = signal<Atencion | null>(null);

  readonly hoy = this.data.hoy();
  readonly barberoId = computed(() => this.auth.usuario()?.barberoId ?? 'b2');
  readonly barbero = computed(() => this.data.barberoPorId(this.barberoId()));
  readonly clientes = computed(() => [...this.data.clientes()].sort((a, b) => a.nombre.localeCompare(b.nombre)));
  readonly productos = computed(() => this.data.productos().filter((p) => p.activo));

  readonly citasDisponibles = computed(() =>
    this.data
      .citasHoyBarbero(this.barberoId())
      .filter((c) => c.estado === 'pendiente' || c.estado === 'confirmada' || c.estado === 'en_atencion')
      .sort((a, b) => a.hora.localeCompare(b.hora)),
  );

  readonly cita = computed(() => this.data.citas().find((c) => c.id === this.citaSeleccionadaId()));

  readonly serviciosBarbero = computed(() => {
    const b = this.barbero();
    if (!b) return this.data.serviciosActivos();
    return this.data.serviciosActivos().filter((s) => b.serviciosIds.includes(s.id));
  });

  readonly servicioActualId = computed(() => {
    if (this.modo() === 'cita') return this.cita()?.servicioId ?? '';
    return this.walkInServicioId() || this.serviciosBarbero()[0]?.id || '';
  });
  readonly servicioActual = computed(() => this.data.servicioPorId(this.servicioActualId()));

  readonly importeProductos = computed(() =>
    this.lineas().reduce((a, l) => a + this.productoPrecio(l.productoId) * l.cantidad, 0),
  );
  readonly importeTotal = computed(() => (this.servicioActual()?.precio ?? 0) + this.importeProductos());
  readonly comisionPct = computed(() => this.barbero()?.comisionPct ?? 50);
  readonly comisionPreview = computed(() => +(this.importeTotal() * (this.comisionPct() / 100)).toFixed(2));

  constructor() {
    const citaId = this.route.snapshot.queryParamMap.get('cita');
    if (citaId && this.data.citas().some((c) => c.id === citaId)) {
      this.citaSeleccionadaId.set(citaId);
      this.modo.set('cita');
      const c = this.data.citas().find((x) => x.id === citaId);
      if (c?.notas) this.notas.set(c.notas);
    }
  }

  readonly puedeConfirmar = computed(() => {
    if (!this.servicioActual()) return false;
    if (this.modo() === 'cita') return !!this.cita();
    return this.walkInNombre().trim().length > 0 || this.walkInClienteId().length > 0;
  });

  mensajePendiente(): string {
    if (!this.servicioActual()) return 'Selecciona un servicio.';
    if (this.modo() === 'walkin' && !this.walkInNombre().trim() && !this.walkInClienteId()) {
      return 'Ingresa el nombre del cliente walk-in.';
    }
    return 'Selecciona una cita para continuar.';
  }

  cambiarModo(modo: 'cita' | 'walkin'): void {
    this.modo.set(modo);
    this.citaSeleccionadaId.set(null);
    this.lineas.set([]);
  }

  seleccionarCita(id: string): void {
    this.citaSeleccionadaId.set(id);
    const c = this.data.citas().find((x) => x.id === id);
    this.metodo.set('Efectivo');
    this.notas.set(c?.notas ?? '');
    this.lineas.set([]);
  }

  deseleccionar(): void {
    this.citaSeleccionadaId.set(null);
    this.lineas.set([]);
  }

  vincularCliente(id: string): void {
    this.walkInClienteId.set(id);
    if (id) {
      const c = this.data.clientePorId(id);
      if (c) this.walkInNombre.set(c.nombre);
    }
  }

  cantidadDe(productoId: string): number {
    return this.lineas().find((l) => l.productoId === productoId)?.cantidad ?? 0;
  }

  agregarProducto(id: string): void {
    const prod = this.data.productoPorId(id);
    if (!prod) return;
    if (this.cantidadDe(id) >= prod.stock) {
      this.toast.error('No hay stock suficiente de este producto.');
      return;
    }
    this.lineas.update((list) => {
      const existe = list.find((l) => l.productoId === id);
      if (existe) return list.map((l) => (l.productoId === id ? { ...l, cantidad: l.cantidad + 1 } : l));
      return [...list, { productoId: id, cantidad: 1 }];
    });
  }

  cambiarCantidad(id: string, delta: number): void {
    const prod = this.data.productoPorId(id);
    this.lineas.update((list) =>
      list
        .map((l) => (l.productoId === id ? { ...l, cantidad: l.cantidad + delta } : l))
        .filter((l) => {
          if (l.productoId !== id) return true;
          if (l.cantidad <= 0) return false;
          return !prod || l.cantidad <= prod.stock;
        }),
    );
  }

  confirmar(): void {
    const servicio = this.servicioActual();
    if (!servicio) {
      this.toast.error('Selecciona un servicio.');
      return;
    }
    const cita = this.cita();
    if (this.modo() === 'cita' && !cita) {
      this.toast.error('Selecciona una cita para atender.');
      return;
    }
    const clienteId = this.modo() === 'cita' ? cita?.clienteId : this.walkInClienteId() || undefined;
    const clienteNombre = this.modo() === 'cita' ? this.cliente(cita!.clienteId) : this.walkInNombre() || this.data.clientePorId(this.walkInClienteId())?.nombre || 'Cliente walk-in';

    try {
      const atencion = this.data.completarAtencion({
        citaId: this.modo() === 'cita' ? cita?.id : undefined,
        clienteId,
        clienteNombre,
        barberoId: this.barberoId(),
        servicioId: servicio.id,
        productos: this.lineas().map((l) => ({ productoId: l.productoId, cantidad: l.cantidad })),
        metodoPago: this.metodo(),
        notas: this.notas() || undefined,
        canal: this.modo() === 'walkin' ? 'walkin' : 'reserva',
      });
      this.completada.set(atencion);
      this.toast.exito(`Atención registrada. Total ${soles(atencion.importeTotal)}.`);
    } catch {
      this.toast.error('No se pudo registrar la atención.');
    }
  }

  reiniciar(): void {
    this.completada.set(null);
    this.citaSeleccionadaId.set(null);
    this.walkInNombre.set('');
    this.walkInClienteId.set('');
    this.walkInServicioId.set('');
    this.lineas.set([]);
    this.notas.set('');
    this.metodo.set('Efectivo');
    this.modo.set('cita');
  }

  cliente(id: string): string {
    return this.data.clientePorId(id)?.nombre ?? 'Cliente';
  }
  servicio(id: string): string {
    return this.data.servicioPorId(id)?.nombre ?? 'Servicio';
  }
  avatarColor(id: string): string {
    return this.data.clientePorId(id)?.avatarColor ?? '#7c8a7a';
  }
  productoNombre(id: string): string {
    return this.data.productoPorId(id)?.nombre ?? 'Producto';
  }
  productoPrecio(id: string): number {
    return this.data.productoPorId(id)?.precio ?? 0;
  }
  productoStock(id: string): number {
    return this.data.productoPorId(id)?.stock ?? 0;
  }
}
