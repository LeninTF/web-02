import { Component, computed, inject } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { DataService } from '../../core/services/data.service';
import { ThemeService } from '../../core/services/theme.service';
import { ToastService } from '../../core/services/toast.service';
import { BadgeComponent } from '../../shared/components/badge';
import { PageHeaderComponent } from '../../shared/components/page-header';
import { StatCardComponent } from '../../shared/components/stat-card';
import { fechaCorta, iniciales, soles } from '../../shared/format';

@Component({
  selector: 'app-barbero-perfil',
  imports: [PageHeaderComponent, StatCardComponent, BadgeComponent],
  styleUrl: './perfil.scss',
  template: `
    @if (barbero(); as b) {
      <app-page-header titulo="Mi perfil" subtitulo="Tu información profesional y tu rendimiento en La Bóveda.">
        <button type="button" class="btn" [class.btn-primary]="!b.disponible" [class.btn-outline]="b.disponible" (click)="toggleDisponible()">
          <span class="material-symbols-rounded">{{ b.disponible ? 'do_not_disturb_on' : 'check_circle' }}</span>
          {{ b.disponible ? 'Marcarme no disponible' : 'Marcarme disponible' }}
        </button>
      </app-page-header>

      <div class="profile-head card">
        <div class="card-body head-body">
          <span class="avatar avatar-lg" [style.background]="b.color">{{ iniciales(b.nombre) }}</span>
          <div class="head-info">
            <div class="row wrap">
              <h2>{{ b.nombre }}</h2>
              @if (b.esPropietario) { <span class="owner">Propietario</span> }
              <app-badge [estado]="b.disponible ? 'activo' : 'inactivo'" [texto]="b.disponible ? 'Disponible' : 'No disponible'" />
            </div>
            <p class="muted">{{ b.especialidades.join(' · ') }}</p>
            <div class="head-meta">
              <span><span class="material-symbols-rounded">call</span>{{ b.telefono }}</span>
              <span><span class="material-symbols-rounded">mail</span>{{ b.email }}</span>
              <span><span class="material-symbols-rounded">badge</span>Desde {{ fechaCorta(b.fechaIngreso) }}</span>
            </div>
          </div>
          <div class="rating-box">
            <span class="material-symbols-rounded">star</span>
            <strong>{{ b.rating }}</strong>
            <small>Calificación</small>
          </div>
        </div>
      </div>

      <div class="grid grid-4 mt-24">
        <app-stat-card icon="content_cut" [value]="totalAtenciones() + ''" sub="Histórico total" label="Atenciones" accent="blue" />
        <app-stat-card icon="point_of_sale" [value]="soles(totalIngresos())" sub="Generado histórico" label="Ingresos" accent="green" />
        <app-stat-card icon="payments" [value]="soles(totalComision())" sub="Comisión acumulada" label="Comisiones" accent="gold" />
        <app-stat-card icon="percent" [value]="b.comisionPct + '%'" sub="Configurable por admin" label="Comisión actual" accent="violet" />
      </div>

      <div class="split mt-24">
        <div class="stack">
          <section class="card">
            <div class="card-head"><div><h3>Servicios que realizo</h3><p>Especialidades habilitadas</p></div></div>
            <div class="card-body">
              <div class="service-chips">
                @for (s of misServicios(); track s.id) {
                  <span class="service-chip">
                    <span class="material-symbols-rounded" [style.color]="s.color">{{ s.icono }}</span>
                    {{ s.nombre }}
                    <small>{{ soles(s.precio) }}</small>
                  </span>
                }
              </div>
            </div>
          </section>

          <section class="card">
            <div class="card-head"><div><h3>Historial de atenciones</h3><p>Últimas atenciones realizadas</p></div></div>
            <div class="table-wrap">
              <table class="data">
                <thead><tr><th>Cliente</th><th>Servicio</th><th>Fecha</th><th class="text-right">Total</th></tr></thead>
                <tbody>
                  @for (a of historial(); track a.id) {
                    <tr>
                      <td class="cell-strong">{{ a.clienteNombre }}</td>
                      <td>{{ a.servicioNombre }}</td>
                      <td>{{ fechaCorta(a.fin) }}</td>
                      <td class="text-right price">{{ soles(a.importeTotal) }}</td>
                    </tr>
                  } @empty {
                    <tr><td colspan="4" class="muted text-center">Sin atenciones registradas.</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <div class="stack">
          <section class="card">
            <div class="card-head"><div><h3>Preferencias</h3><p>Apariencia de la aplicación</p></div></div>
            <div class="card-body">
              <p class="muted small">Tema visual</p>
              <div class="chips mt-8">
                <button type="button" class="chip" [class.active]="theme.tema() === 'hueso'" (click)="theme.set('hueso')">Hueso</button>
                <button type="button" class="chip" [class.active]="theme.tema() === 'oscuro'" (click)="theme.set('oscuro')">Oscuro</button>
              </div>
              <hr class="divider" />
              <div class="info-line"><span>Especialidades</span><strong>{{ b.especialidades.length }}</strong></div>
              <div class="info-line"><span>Servicios habilitados</span><strong>{{ misServicios().length }}</strong></div>
              <div class="info-line"><span>Estado laboral</span><strong>{{ b.activo ? 'Activo' : 'Inactivo' }}</strong></div>
              <div class="info-line"><span>Disponibilidad</span><strong>{{ b.disponible ? 'Disponible' : 'No disponible' }}</strong></div>
            </div>
          </section>

          <section class="card commission-card">
            <div class="card-body">
              <p class="eyebrow">Liquidación</p>
              <div class="pending">{{ soles(pendiente()) }}</div>
              <p class="muted small">Comisión pendiente de liquidación</p>
              <p class="hint mt-8">La liquidación es simulada y se gestiona desde el perfil administrador.</p>
            </div>
          </section>
        </div>
      </div>
    }
  `,
})
export class BarberoPerfilComponent {
  private readonly data = inject(DataService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  readonly theme = inject(ThemeService);

  readonly soles = soles;
  readonly fechaCorta = fechaCorta;
  readonly iniciales = iniciales;

  readonly barberoId = computed(() => this.auth.usuario()?.barberoId ?? 'b2');
  readonly barbero = computed(() => this.data.barberoPorId(this.barberoId()));

  readonly historial = computed(() =>
    this.data
      .atenciones()
      .filter((a) => a.barberoId === this.barberoId())
      .sort((a, b) => b.fin.localeCompare(a.fin))
      .slice(0, 12),
  );
  readonly totalAtenciones = computed(
    () => this.data.atenciones().filter((a) => a.barberoId === this.barberoId()).length,
  );
  readonly totalIngresos = computed(() =>
    this.data.atenciones().filter((a) => a.barberoId === this.barberoId()).reduce((a, x) => a + x.importeTotal, 0),
  );
  readonly totalComision = computed(() =>
    this.data.comisionesBarbero(this.barberoId()).reduce((a, x) => a + x.monto, 0),
  );
  readonly pendiente = computed(() => this.data.comisionesPendientesBarbero(this.barberoId()));
  readonly misServicios = computed(() => {
    const b = this.barbero();
    if (!b) return [];
    return this.data.servicios().filter((s) => b.serviciosIds.includes(s.id));
  });

  toggleDisponible(): void {
    const b = this.barbero();
    if (!b) return;
    this.data.guardarBarbero({ ...b, disponible: !b.disponible });
    this.toast.exito(`Ahora estás ${b.disponible ? 'no disponible' : 'disponible'} para reservas.`);
  }
}
