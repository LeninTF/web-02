import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cita } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { DataService } from '../../core/services/data.service';
import { ToastService } from '../../core/services/toast.service';
import { isoDate, sumarDias } from '../../data/mock-data';
import { BadgeComponent } from '../../shared/components/badge';
import { EmptyStateComponent } from '../../shared/components/empty-state';
import { PageHeaderComponent } from '../../shared/components/page-header';
import { fechaConDia, soles } from '../../shared/format';

interface DiaSemana {
  iso: string;
  dia: string;
  num: string;
  esHoy: boolean;
  citas: Cita[];
}

@Component({
  selector: 'app-barbero-agenda',
  imports: [RouterLink, PageHeaderComponent, BadgeComponent, EmptyStateComponent],
  styleUrl: './agenda.scss',
  template: `
    <app-page-header titulo="Mi agenda" subtitulo="Organiza tu jornada y gestiona el estado de cada cita.">
      <a routerLink="/barbero/atencion" class="btn btn-primary">
        <span class="material-symbols-rounded">add</span> Registrar atención
      </a>
    </app-page-header>

    <section class="card mb-16">
      <div class="card-body toolbar">
        <div class="tabs compact">
          <button type="button" class="tab" [class.active]="vista() === 'dia'" (click)="vista.set('dia')">Vista diaria</button>
          <button type="button" class="tab" [class.active]="vista() === 'semana'" (click)="vista.set('semana')">Vista semanal</button>
        </div>
        <div class="nav-date">
          <button type="button" class="icon-btn" (click)="mover(-1)" aria-label="Anterior"><span class="material-symbols-rounded">chevron_left</span></button>
          <button type="button" class="btn btn-ghost btn-sm" (click)="hoy()">Hoy</button>
          <button type="button" class="icon-btn" (click)="mover(1)" aria-label="Siguiente"><span class="material-symbols-rounded">chevron_right</span></button>
          <span class="current-date">{{ fechaTitulo() }}</span>
        </div>
      </div>
    </section>

    @if (vista() === 'dia') {
      <section class="card">
        <div class="card-head">
          <div><h3>{{ fechaConDia(fecha()) }}</h3><p>{{ citasDia().length }} citas · {{ totalDia() }}</p></div>
          <div class="chips">
            @for (e of estados; track e) {
              <button type="button" class="chip" [class.active]="filtro() === e.valor" (click)="filtro.set(e.valor)">{{ e.label }}</button>
            }
          </div>
        </div>
        @if (citasFiltradas().length) {
          <div class="card-body timeline">
            @for (c of citasFiltradas(); track c.id) {
              <div class="timeline-row">
                <div class="timeline-time">
                  <strong>{{ c.hora }}</strong>
                  <small>{{ c.duracionMin }} min</small>
                </div>
                <div class="timeline-dot" [class]="'dot-' + c.estado"></div>
                <div class="timeline-card">
                  <div class="row-between wrap">
                    <div>
                      <h4>{{ cliente(c.clienteId) }}</h4>
                      <p class="muted">{{ servicio(c.servicioId) }} · {{ soles(c.precio) }}</p>
                    </div>
                    <app-badge [estado]="c.estado" />
                  </div>
                  @if (c.notas) {
                    <p class="note"><span class="material-symbols-rounded">notes</span>{{ c.notas }}</p>
                  }
                  <div class="row wrap actions">
                    @if (c.estado === 'pendiente') {
                      <button type="button" class="btn btn-outline btn-sm" (click)="confirmar(c.id)">
                        <span class="material-symbols-rounded">check</span> Confirmar
                      </button>
                    }
                    @if (c.estado === 'confirmada') {
                      <button type="button" class="btn btn-outline btn-sm" (click)="iniciar(c.id)">
                        <span class="material-symbols-rounded">play_arrow</span> Iniciar atención
                      </button>
                    }
                    @if (c.estado === 'pendiente' || c.estado === 'confirmada' || c.estado === 'en_atencion') {
                      <a class="btn btn-primary btn-sm" [routerLink]="['/barbero/atencion']" [queryParams]="{ cita: c.id }">
                        <span class="material-symbols-rounded">content_cut</span> Atender
                      </a>
                      <button type="button" class="btn btn-danger btn-sm" (click)="cancelar(c.id)">
                        Cancelar
                      </button>
                    }
                  </div>
                </div>
              </div>
            }
          </div>
        } @else {
          <app-empty-state icono="event_busy" titulo="Sin citas este día" mensaje="No hay citas que coincidan con el filtro seleccionado." />
        }
      </section>
    } @else {
      <div class="week">
        @for (d of semana(); track d.iso) {
          <div class="week-day card" [class.today]="d.esHoy">
            <div class="week-head">
              <span>{{ d.dia }}</span>
              <strong>{{ d.num }}</strong>
            </div>
            <div class="week-body">
              @for (c of d.citas; track c.id) {
                <a class="week-cita" [routerLink]="['/barbero/atencion']" [queryParams]="{ cita: c.id }">
                  <span class="wc-time">{{ c.hora }}</span>
                  <span class="wc-name">{{ cliente(c.clienteId) }}</span>
                  <span class="wc-service">{{ servicio(c.servicioId) }}</span>
                  <app-badge [estado]="c.estado" />
                </a>
              } @empty {
                <p class="free">Libre</p>
              }
            </div>
          </div>
        }
      </div>
    }
  `,
})
export class BarberoAgendaComponent {
  private readonly data = inject(DataService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly soles = soles;
  readonly fechaConDia = fechaConDia;

  readonly estados = [
    { valor: 'todas', label: 'Todas' },
    { valor: 'pendiente', label: 'Pendientes' },
    { valor: 'confirmada', label: 'Confirmadas' },
    { valor: 'en_atencion', label: 'En atención' },
    { valor: 'completada', label: 'Completadas' },
  ];

  readonly vista = signal<'dia' | 'semana'>('dia');
  readonly fecha = signal(this.data.hoy());
  readonly filtro = signal('todas');

  readonly barberoId = computed(() => this.auth.usuario()?.barberoId ?? 'b2');
  readonly citasDia = computed(() =>
    this.data
      .citasDeBarbero(this.barberoId(), this.fecha())
      .filter((c) => c.estado !== 'cancelada'),
  );
  readonly citasFiltradas = computed(() => {
    const f = this.filtro();
    return this.citasDia().filter((c) => f === 'todas' || c.estado === f);
  });
  readonly totalDia = computed(() => {
    const t = this.citasDia().reduce((a, c) => a + c.precio, 0);
    return soles(t);
  });

  readonly fechaTitulo = computed(() => {
    if (this.vista() === 'dia') return fechaConDia(this.fecha());
    const dias = this.semana();
    return `${fechaConDia(dias[0].iso)} — ${fechaConDia(dias[6].iso)}`;
  });

  readonly semana = computed<DiaSemana[]>(() => {
    const base = new Date(`${this.fecha()}T00:00:00`);
    const dow = base.getDay();
    const offset = dow === 0 ? -6 : 1 - dow;
    const lunes = sumarDias(base, offset);
    const hoy = this.data.hoy();
    const out: DiaSemana[] = [];
    for (let i = 0; i < 7; i++) {
      const d = sumarDias(lunes, i);
      const iso = isoDate(d);
      out.push({
        iso,
        dia: d.toLocaleDateString('es-PE', { weekday: 'short' }),
        num: `${d.getDate()}`,
        esHoy: iso === hoy,
        citas: this.data
          .citasDeBarbero(this.barberoId(), iso)
          .filter((c) => c.estado !== 'cancelada'),
      });
    }
    return out;
  });

  mover(dir: number): void {
    const step = this.vista() === 'semana' ? 7 : 1;
    this.fecha.set(isoDate(sumarDias(new Date(`${this.fecha()}T00:00:00`), dir * step)));
  }
  hoy(): void {
    this.fecha.set(this.data.hoy());
  }

  confirmar(id: string): void {
    this.data.cambiarEstadoCita(id, 'confirmada');
    this.toast.exito('Cita confirmada. El cliente verá el cambio.');
  }
  iniciar(id: string): void {
    this.data.cambiarEstadoCita(id, 'en_atencion');
    this.toast.info('Atención iniciada.');
  }
  cancelar(id: string): void {
    if (!confirm('¿Cancelar esta cita? Se notificará al cliente y al administrador.')) return;
    this.data.cancelarCita(id);
    this.toast.exito('Cita cancelada.');
  }

  cliente(id: string): string {
    return this.data.clientePorId(id)?.nombre ?? 'Cliente';
  }
  servicio(id: string): string {
    return this.data.servicioPorId(id)?.nombre ?? 'Servicio';
  }
}
