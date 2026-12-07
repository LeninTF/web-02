import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Cita } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { DataService } from '../../core/services/data.service';
import { ToastService } from '../../core/services/toast.service';
import { isoDate } from '../../data/mock-data';
import { PageHeaderComponent } from '../../shared/components/page-header';
import { fechaCorta, fechaConDia, hora12, iniciales, soles } from '../../shared/format';

interface OpcionHorario {
  hora: string;
  barberoId: string;
}

interface GrupoHorario {
  id: string;
  titulo: string;
  icono: string;
  slots: OpcionHorario[];
}

interface DiaRapido {
  iso: string;
  dia: string;
  num: string;
  mes: string;
}

@Component({
  selector: 'app-cliente-reservar',
  imports: [RouterLink, PageHeaderComponent],
  styleUrl: './reservar.scss',
  template: `
    <app-page-header titulo="Reservar una cita" subtitulo="Elige tu servicio, barbero y horario en pocos pasos." />

    @if (confirmada(); as c) {
      <section class="receipt card">
        <div class="receipt-top">
          <span class="check material-symbols-rounded">check_circle</span>
          <h2>¡Reserva registrada!</h2>
          <p>Tu cita quedó pendiente de confirmación. Recibirás una notificación cuando el barbero la confirme.</p>
        </div>
        <div class="receipt-grid">
          <div><small>Servicio</small><strong>{{ servicioNombre(c.servicioId) }}</strong></div>
          <div><small>Barbero</small><strong>{{ barberoNombre(c.barberoId) }}</strong></div>
          <div><small>Fecha</small><strong>{{ fechaConDia(c.fecha) }}</strong></div>
          <div><small>Hora</small><strong>{{ hora12(c.hora) }}</strong></div>
          <div><small>Duración</small><strong>{{ c.duracionMin }} min</strong></div>
          <div><small>Total</small><strong class="price">{{ soles(c.precio) }}</strong></div>
        </div>
        <p class="receipt-code">Código de reserva: <strong>{{ c.id.toUpperCase() }}</strong></p>
        <div class="row wrap receipt-actions">
          <a routerLink="/cliente/historial" class="btn btn-primary">
            <span class="material-symbols-rounded">calendar_month</span> Ver mis citas
          </a>
          <button type="button" class="btn btn-outline" (click)="reiniciar()">
            <span class="material-symbols-rounded">add</span> Nueva reserva
          </button>
        </div>
      </section>
    } @else {
      <div class="stepper">
        @for (s of [1, 2, 3, 4]; track s) {
          <div class="step" [class.active]="paso() === s" [class.done]="paso() > s">
            <span class="step-num">{{ paso() > s ? '✓' : s }}</span>
            <div>
              <small>Paso {{ s }}</small>
              <strong>{{ stepNombre(s) }}</strong>
            </div>
          </div>
        }
      </div>

      <div class="booking-layout">
        <section class="card booking-main">
          <div class="card-body">
            @switch (paso()) {
              @case (1) {
                <h3 class="block-title">Selecciona un servicio</h3>
                <div class="pick-services">
                  @for (s of servicios(); track s.id) {
                    <button type="button" class="pick-service" [class.selected]="servicioId() === s.id" (click)="elegirServicio(s.id)">
                      <span class="pick-icon material-symbols-rounded" [style.color]="s.color" [style.background]="s.color + '18'">{{ s.icono }}</span>
                      <span class="pick-info">
                        <strong>{{ s.nombre }}</strong>
                        <small>{{ s.duracionMin }} min · {{ s.categoria }}</small>
                      </span>
                      <span class="price">{{ soles(s.precio) }}</span>
                    </button>
                  }
                </div>
              }

              @case (2) {
                <h3 class="block-title">Elige a tu barbero</h3>
                <p class="block-sub">Puedes elegir a un profesional o dejar que asignemos al primero disponible.</p>
                <div class="pick-barbers">
                  <button type="button" class="pick-barber any" [class.selected]="barberoId() === 'any'" (click)="elegirBarbero('any')">
                    <span class="avatar" style="background: var(--gold)">?</span>
                    <span class="pick-info">
                      <strong>Cualquier barbero disponible</strong>
                      <small>Asignación automática según disponibilidad</small>
                    </span>
                  </button>
                  @for (b of barberosDisponibles(); track b.id) {
                    <button type="button" class="pick-barber" [class.selected]="barberoId() === b.id" (click)="elegirBarbero(b.id)">
                      <span class="avatar" [style.background]="b.color">{{ iniciales(b.nombre) }}</span>
                      <span class="pick-info">
                        <strong>{{ b.nombre }}</strong>
                        <small>{{ b.especialidades.join(' · ') }}</small>
                      </span>
                      <span class="rating"><span class="material-symbols-rounded">star</span>{{ b.rating }}</span>
                    </button>
                  }
                </div>
              }

              @case (3) {
                <h3 class="block-title">Selecciona fecha y horario</h3>
                <div class="quick-days">
                  @for (d of diasRapidos(); track d.iso) {
                    <button type="button" class="day" [class.active]="fecha() === d.iso" (click)="cambiarFecha(d.iso)">
                      <span>{{ d.dia }}</span>
                      <strong>{{ d.num }}</strong>
                      <small>{{ d.mes }}</small>
                    </button>
                  }
                </div>
                <div class="field mt-16">
                  <label>O elige otra fecha</label>
                  <input type="date" [min]="hoy" [max]="fechaMax" [value]="fecha()" (change)="cambiarFecha($any($event.target).value)" />
                </div>
                <div class="horarios-head row-between">
                  <strong>Horarios disponibles</strong>
                  <span class="muted small">{{ fechaConDia(fecha()) }}</span>
                </div>
                @if (gruposHorarios().length) {
                  @for (g of gruposHorarios(); track g.id) {
                    <div class="slot-group">
                      <div class="slot-group-head">
                        <span class="material-symbols-rounded">{{ g.icono }}</span>
                        <strong>{{ g.titulo }}</strong>
                        <small>{{ g.slots.length }} {{ g.slots.length === 1 ? 'horario' : 'horarios' }}</small>
                      </div>
                      <div class="slots">
                        @for (o of g.slots; track o.hora) {
                          <button type="button" class="slot" [class.active]="hora() === o.hora" (click)="elegirHora(o)">
                            {{ hora12(o.hora) }}
                            @if (barberoId() === 'any') {
                              <small>{{ barberoNombre(o.barberoId).split(' ')[0] }}</small>
                            }
                          </button>
                        }
                      </div>
                    </div>
                  }
                } @else {
                  <div class="no-slots">
                    <span class="material-symbols-rounded">event_busy</span>
                    <p>No hay horarios disponibles para esta fecha. Prueba otro día o servicio.</p>
                  </div>
                }
              }

              @case (4) {
                <h3 class="block-title">Revisa y confirma tu reserva</h3>
                <div class="summary">
                  <div class="sum-row"><span>Servicio</span><strong>{{ servicioNombre(servicioId()) }}</strong></div>
                  <div class="sum-row"><span>Barbero</span><strong>{{ barberoNombre(barberoResuelto()) }}</strong></div>
                  <div class="sum-row"><span>Fecha</span><strong>{{ fechaConDia(fecha()) }}</strong></div>
                  <div class="sum-row"><span>Hora</span><strong>{{ hora12(hora()) }}</strong></div>
                  <div class="sum-row"><span>Duración</span><strong>{{ servicio()?.duracionMin }} min</strong></div>
                  <div class="sum-row total"><span>Total estimado</span><strong class="price">{{ soles(servicio()?.precio ?? 0) }}</strong></div>
                </div>
                <div class="field mt-16">
                  <label for="notas">Comentarios para tu barbero (opcional)</label>
                  <textarea id="notas" [value]="notas()" (input)="notas.set($any($event.target).value)" placeholder="Ej. Prefiero un degradado suave..."></textarea>
                </div>
                <p class="hint">Al confirmar se registra una reserva en tu historial y en la agenda del barbero.</p>
              }
            }

            <div class="booking-actions" [class.only-back]="paso() === 1">
              @if (paso() > 1) {
                <button type="button" class="btn btn-ghost" (click)="atras()">
                  <span class="material-symbols-rounded">arrow_back</span> Atrás
                </button>
              }
              @if (paso() === 4) {
                <button type="button" class="btn btn-primary" (click)="confirmar()">
                  <span class="material-symbols-rounded">check</span> Confirmar reserva
                </button>
              }
            </div>
          </div>
        </section>

        <aside class="card summary-side">
          <div class="card-body">
            <p class="eyebrow">Resumen</p>
            @if (servicio(); as s) {
              <div class="side-service">
                <span class="pick-icon material-symbols-rounded" [style.color]="s.color" [style.background]="s.color + '18'">{{ s.icono }}</span>
                <div>
                  <strong>{{ s.nombre }}</strong>
                  <small>{{ s.duracionMin }} min</small>
                </div>
              </div>
              <hr class="divider" />
            } @else {
              <p class="muted small">Selecciona un servicio para comenzar.</p>
            }
            <div class="side-line"><span>Barbero</span><strong>{{ barberoLabel() }}</strong></div>
            <div class="side-line"><span>Fecha</span><strong>{{ fechaConDia(fecha()) }}</strong></div>
            <div class="side-line"><span>Hora</span><strong>{{ hora() ? hora12(hora()) : '—' }}</strong></div>
            <hr class="divider" />
            <div class="side-line total"><span>Total</span><strong class="price">{{ soles(servicio()?.precio ?? 0) }}</strong></div>
            <div class="trust">
              <span class="material-symbols-rounded">verified</span>
              <p>Reserva simulada sin pago en línea. El pago se realiza en el local.</p>
            </div>
          </div>
        </aside>
      </div>
    }
  `,
})
export class ClienteReservarComponent {
  private readonly data = inject(DataService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly route = inject(ActivatedRoute);

  readonly soles = soles;
  readonly iniciales = iniciales;
  readonly fechaConDia = fechaConDia;
  readonly fechaCorta = fechaCorta;
  readonly hora12 = hora12;

  readonly hoy = this.data.hoy();
  readonly fechaMax = this.sumar(this.hoy, 30);
  readonly paso = signal(1);
  readonly servicioId = signal<string | null>(null);
  readonly barberoId = signal('any');
  readonly fecha = signal(this.hoy);
  readonly hora = signal('');
  readonly notas = signal('');
  readonly confirmada = signal<Cita | null>(null);
  readonly barberoResuelto = signal('');

  readonly servicios = computed(() => this.data.serviciosActivos());
  readonly servicio = computed(() => this.data.servicioPorId(this.servicioId() ?? undefined));
  readonly diasRapidos = computed<DiaRapido[]>(() => {
    const out: DiaRapido[] = [];
    for (let i = 0; i < 6; i++) {
      const d = this.addDays(new Date(), i);
      const iso = isoDate(d);
      out.push({
        iso,
        dia: d.toLocaleDateString('es-PE', { weekday: 'short' }),
        num: `${d.getDate()}`,
        mes: d.toLocaleDateString('es-PE', { month: 'short' }),
      });
    }
    return out;
  });

  readonly barberosDisponibles = computed(() => {
    const s = this.servicio();
    if (!s) return this.data.barberosActivos();
    return this.data.barberosActivos().filter((b) => b.serviciosIds.includes(s.id));
  });

  readonly horarios = computed<OpcionHorario[]>(() => {
    const s = this.servicio();
    if (!s) return [];
    const fecha = this.fecha();
    const barberos =
      this.barberoId() === 'any'
        ? this.barberosDisponibles()
        : this.barberosDisponibles().filter((b) => b.id === this.barberoId());
    const mapa = new Map<string, string>();
    for (const b of barberos) {
      for (const h of this.data.disponibilidad(b.id, fecha, s.duracionMin)) {
        if (!mapa.has(h)) mapa.set(h, b.id);
      }
    }
    return [...mapa.entries()]
      .map(([hora, barberoId]) => ({ hora, barberoId }))
      .sort((a, b) => a.hora.localeCompare(b.hora));
  });

  readonly gruposHorarios = computed<GrupoHorario[]>(() => {
    const definiciones = [
      { id: 'manana', titulo: 'Mañana', icono: 'wb_sunny', desde: 0, hasta: 12 },
      { id: 'tarde', titulo: 'Tarde', icono: 'wb_twilight', desde: 12, hasta: 19 },
      { id: 'noche', titulo: 'Noche', icono: 'nights_stay', desde: 19, hasta: 24 },
    ];
    const slots = this.horarios();
    return definiciones
      .map((d) => ({
        id: d.id,
        titulo: d.titulo,
        icono: d.icono,
        slots: slots.filter((o) => {
          const h = Number(o.hora.split(':')[0]);
          return h >= d.desde && h < d.hasta;
        }),
      }))
      .filter((g) => g.slots.length > 0);
  });

  constructor() {
    const pre = this.route.snapshot.queryParamMap.get('servicio');
    if (pre && this.data.servicioPorId(pre)) {
      this.servicioId.set(pre);
      this.paso.set(2);
    }
  }

  private addDays(base: Date, dias: number): Date {
    const d = new Date(base);
    d.setDate(d.getDate() + dias);
    return d;
  }
  private sumar(iso: string, dias: number): string {
    const [y, m, d] = iso.split('-').map(Number);
    return isoDate(this.addDays(new Date(y, m - 1, d), dias));
  }

  stepNombre(n: number): string {
    return ['Servicio', 'Barbero', 'Fecha y hora', 'Confirmar'][n - 1];
  }

  elegirServicio(id: string): void {
    this.servicioId.set(id);
    this.hora.set('');
    this.barberoResuelto.set('');
    this.paso.set(2);
  }

  elegirBarbero(id: string): void {
    this.barberoId.set(id);
    this.hora.set('');
    this.barberoResuelto.set('');
    this.paso.set(3);
  }

  cambiarFecha(iso: string): void {
    if (!iso) return;
    if (iso < this.hoy) {
      this.toast.error('No puedes seleccionar una fecha pasada.');
      return;
    }
    this.fecha.set(iso);
    this.hora.set('');
    this.barberoResuelto.set('');
  }

  elegirHora(o: OpcionHorario): void {
    this.hora.set(o.hora);
    this.barberoResuelto.set(o.barberoId);
    this.paso.set(4);
  }

  atras(): void {
    this.paso.update((p) => Math.max(1, p - 1));
  }

  reiniciar(): void {
    this.confirmada.set(null);
    this.servicioId.set(null);
    this.barberoId.set('any');
    this.fecha.set(this.hoy);
    this.hora.set('');
    this.notas.set('');
    this.barberoResuelto.set('');
    this.paso.set(1);
  }

  confirmar(): void {
    const servicio = this.servicio();
    const clienteId = this.authClienteId();
    if (!servicio) {
      this.toast.error('Selecciona un servicio.');
      return;
    }
    if (!this.hora() || !this.barberoResuelto()) {
      this.toast.error('Selecciona un horario disponible.');
      return;
    }
    try {
      const cita = this.data.crearReserva({
        clienteId,
        barberoId: this.barberoResuelto(),
        servicioId: servicio.id,
        fecha: this.fecha(),
        hora: this.hora(),
        notas: this.notas() || undefined,
      });
      this.confirmada.set(cita);
      this.toast.exito('Reserva registrada correctamente.');
    } catch {
      this.toast.error('No se pudo registrar la reserva. Intenta otro horario.');
    }
  }

  private authClienteId(): string {
    return this.auth.usuario()?.clienteId ?? 'c1';
  }

  servicioNombre(id: string | null): string {
    return this.data.servicioPorId(id ?? undefined)?.nombre ?? '—';
  }
  barberoNombre(id: string | null): string {
    if (!id) return 'Por asignar';
    return this.data.barberoPorId(id)?.nombre ?? 'Por asignar';
  }
  barberoLabel(): string {
    if (this.barberoId() === 'any') {
      return this.barberoResuelto() ? this.barberoNombre(this.barberoResuelto()) : 'Cualquiera disponible';
    }
    return this.barberoNombre(this.barberoId());
  }
}
