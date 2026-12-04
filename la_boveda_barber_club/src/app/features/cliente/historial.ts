import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { DataService } from '../../core/services/data.service';
import { ToastService } from '../../core/services/toast.service';
import { BadgeComponent } from '../../shared/components/badge';
import { EmptyStateComponent } from '../../shared/components/empty-state';
import { PageHeaderComponent } from '../../shared/components/page-header';
import { fechaCorta, soles } from '../../shared/format';

@Component({
  selector: 'app-cliente-historial',
  imports: [RouterLink, PageHeaderComponent, BadgeComponent, EmptyStateComponent],
  template: `
    <app-page-header titulo="Mis citas" subtitulo="Consulta y gestiona todas tus reservas y atenciones.">
      <a routerLink="/cliente/reservar" class="btn btn-primary">
        <span class="material-symbols-rounded">add</span> Nueva reserva
      </a>
    </app-page-header>

    <section class="journey card mb-16">
      <div class="card-body">
        <div class="journey-copy">
          <p class="eyebrow">Tu trayectoria</p>
          <p class="journey-lead">
            Has vivido <strong>{{ contar('completada') }} experiencias</strong> en La Bóveda.
          </p>
          <p class="muted small">
            {{ todas().length }} reservas forman parte de tu historia con nosotros.
          </p>
        </div>
        <div class="journey-stats">
          <div class="journey-item">
            <strong>{{ contar('completada') }}</strong>
            <span>experiencias vividas</span>
          </div>
          <div class="journey-item">
            <strong>{{ contar('confirmada') + contar('pendiente') }}</strong>
            <span>visitas por venir</span>
          </div>
          <div class="journey-item">
            <strong>{{ contar('cancelada') }}</strong>
            <span>reservas en pausa</span>
          </div>
        </div>
      </div>
    </section>

    <section class="card mb-16">
      <div class="card-body">
        <div class="filters">
          <div class="chips">
            @for (e of estados; track e.valor) {
              <button type="button" class="chip" [class.active]="filtroEstado() === e.valor" (click)="filtroEstado.set(e.valor)">
                {{ e.label }}
              </button>
            }
          </div>
          <div class="dates">
            <div class="field">
              <label>Desde</label>
              <input type="date" [value]="desde()" (change)="desde.set($any($event.target).value)" />
            </div>
            <div class="field">
              <label>Hasta</label>
              <input type="date" [value]="hasta()" (change)="hasta.set($any($event.target).value)" />
            </div>
            <button type="button" class="btn btn-ghost btn-sm" (click)="limpiar()">Limpiar</button>
          </div>
        </div>
      </div>
    </section>

    <section class="card">
      @if (filtradas().length) {
        <div class="table-wrap">
          <table class="data">
            <thead>
              <tr>
                <th>Servicio</th>
                <th class="hide-sm">Barbero</th>
                <th>Fecha y hora</th>
                <th class="hide-sm">Precio</th>
                <th>Estado</th>
                <th class="text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              @for (c of filtradas(); track c.id) {
                <tr>
                  <td class="cell-strong">{{ servicio(c.servicioId) }}</td>
                  <td class="hide-sm">{{ barbero(c.barberoId) }}</td>
                  <td>
                    <div class="date-cell">
                      <strong>{{ fechaCorta(c.fecha) }}</strong>
                      <small class="muted">{{ c.hora }} · {{ c.duracionMin }} min</small>
                    </div>
                  </td>
                  <td class="hide-sm price">{{ soles(c.precio) }}</td>
                  <td><app-badge [estado]="c.estado" /></td>
                  <td>
                    <div class="table-actions">
                      @if (puedeCancelar(c.fecha, c.estado)) {
                        <button type="button" class="btn btn-danger btn-sm" (click)="cancelar(c.id)">Cancelar</button>
                      } @else {
                        <span class="muted" style="font-size:12px">—</span>
                      }
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else {
        <app-empty-state icono="event_busy" titulo="Sin citas para mostrar" mensaje="Ajusta los filtros o reserva tu próxima visita.">
          <a routerLink="/cliente/reservar" class="btn btn-primary btn-sm mt-8">Reservar ahora</a>
        </app-empty-state>
      }
    </section>
  `,
  styles: [
    `
      .journey .card-body {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 24px;
      }
      .journey-copy { flex: 1 1 320px; }
      .journey-lead {
        margin: 10px 0 4px;
        font-family: var(--font-display);
        font-size: clamp(1.35rem, 2.4vw, 1.75rem);
        font-weight: 500;
        line-height: 1.3;
        color: var(--text);
      }
      .journey-lead strong { color: var(--gold-strong); }
      .journey-stats { display: flex; flex-wrap: wrap; gap: 40px; }
      .journey-item { display: flex; flex-direction: column; gap: 3px; }
      .journey-item strong { font-family: var(--font-display); font-size: 1.7rem; font-weight: 500; color: var(--text); line-height: 1; }
      .journey-item span { font-size: 10.5px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--text-muted); max-width: 12ch; }
      .small { font-size: 12.5px; }
      .filters { display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-end; justify-content: space-between; }
      .dates { display: flex; gap: 12px; align-items: flex-end; }
      .dates .field { margin-bottom: 0; }
      .dates input { min-height: 38px; }
      .date-cell { display: flex; flex-direction: column; line-height: 1.3; }
      .date-cell small { font-size: 11px; }
      @media (max-width: 620px) {
        .dates { flex-wrap: wrap; }
        .journey-stats { gap: 26px; }
      }
    `,
  ],
})
export class ClienteHistorialComponent {
  private readonly data = inject(DataService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  readonly soles = soles;
  readonly fechaCorta = fechaCorta;

  readonly estados = [
    { valor: 'todas', label: 'Todas' },
    { valor: 'pendiente', label: 'Pendientes' },
    { valor: 'confirmada', label: 'Confirmadas' },
    { valor: 'completada', label: 'Completadas' },
    { valor: 'cancelada', label: 'Canceladas' },
  ];

  readonly filtroEstado = signal('todas');
  readonly desde = signal('');
  readonly hasta = signal('');

  readonly clienteId = computed(() => this.auth.usuario()?.clienteId ?? 'c1');
  readonly todas = computed(() => this.data.citasDeCliente(this.clienteId()));

  readonly filtradas = computed(() =>
    this.todas().filter((c) => {
      const okEstado = this.filtroEstado() === 'todas' || c.estado === this.filtroEstado();
      const okDesde = !this.desde() || c.fecha >= this.desde();
      const okHasta = !this.hasta() || c.fecha <= this.hasta();
      return okEstado && okDesde && okHasta;
    }),
  );

  contar(estado: string): number {
    return this.todas().filter((c) => c.estado === estado).length;
  }
  servicio(id: string): string {
    return this.data.servicioPorId(id)?.nombre ?? 'Servicio';
  }
  barbero(id: string): string {
    return this.data.barberoPorId(id)?.nombre ?? 'Barbero';
  }
  puedeCancelar(fecha: string, estado: string): boolean {
    return fecha >= this.data.hoy() && (estado === 'pendiente' || estado === 'confirmada');
  }
  limpiar(): void {
    this.filtroEstado.set('todas');
    this.desde.set('');
    this.hasta.set('');
  }
  cancelar(id: string): void {
    if (!confirm('¿Deseas cancelar esta reserva? Esta acción no se puede deshacer.')) return;
    this.data.cancelarCita(id);
    this.toast.exito('Reserva cancelada. Se actualizó la agenda del barbero.');
  }
}
