import { Component, computed, inject } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { DataService } from '../../core/services/data.service';
import { ToastService } from '../../core/services/toast.service';
import { PageHeaderComponent } from '../../shared/components/page-header';
import { fechaCorta, numero } from '../../shared/format';

@Component({
  selector: 'app-cliente-rewards',
  imports: [PageHeaderComponent],
  styleUrl: './rewards.scss',
  template: `
    @if (cliente(); as c) {
      <app-page-header titulo="Bóveda Rewards" subtitulo="Acumula puntos con cada visita y canjéalos por beneficios exclusivos." />

      <section class="rewards-hero">
        <div class="hero-left">
          <p class="eyebrow">Programa de fidelización</p>
          <p class="level-line">Tu distinción actual es <strong>{{ nivel().nombre }}</strong></p>
          @if (siguiente(); as sig) {
            <p class="hero-message">
              Te encuentras a solo <strong>{{ sig.minPuntos - puntos() }} puntos</strong> de alcanzar
              {{ sig.nombre }} Member.
            </p>
            <div class="progress"><span [style.width.%]="progreso()"></span></div>
          } @else {
            <p class="hero-message">Disfrutas ya de la distinción más alta de La Bóveda.</p>
            <div class="progress"><span style="width:100%"></span></div>
          }
          <p class="points-balance">{{ numero(puntos()) }} <small>puntos disponibles en tu cuenta</small></p>
        </div>
        <div class="hero-card">
          <span class="material-symbols-rounded">workspace_premium</span>
          <strong>{{ c.nombre }}</strong>
          <span class="card-level">{{ nivel().nombre }}</span>
          <small>Miembro La Bóveda</small>
        </div>
      </section>

      <div class="grid grid-3 mt-24">
        @for (n of niveles(); track n.nombre) {
          <div class="level-card card" [class.current]="n.nombre === nivel().nombre">
            <div class="card-body">
              <div class="row-between">
                <h3>{{ n.nombre }}</h3>
                @if (n.nombre === nivel().nombre) { <span class="tag">Tu nivel</span> }
              </div>
              <p class="muted small">Se accede desde {{ n.minPuntos }} puntos</p>
              <ul>
                @for (b of n.beneficios; track b) {
                  <li><span class="material-symbols-rounded">check</span>{{ b }}</li>
                }
              </ul>
            </div>
          </div>
        }
      </div>

      <app-page-header titulo="Recompensas disponibles" subtitulo="Canjea tus puntos por beneficios pensados para ti." class="section-head" />

      <div class="grid grid-4">
        @for (r of recompensas(); track r.id) {
          <div class="reward card">
            <div class="card-body">
              <div class="reward-head">
                <span class="reward-icon material-symbols-rounded">{{ r.icono }}</span>
                <span class="cost">{{ r.costoPuntos }} puntos</span>
              </div>
              <h4>{{ r.nombre }}</h4>
              <p class="muted">{{ r.descripcion }}</p>
              <div class="reward-foot">
                <button type="button" class="btn btn-primary btn-sm btn-block" [disabled]="puntos() < r.costoPuntos" (click)="canjear(r.id, r.nombre, r.costoPuntos)">
                  {{ puntos() < r.costoPuntos ? 'Aún no disponible' : 'Canjear experiencia' }}
                </button>
              </div>
            </div>
          </div>
        }
      </div>

      <section class="card mt-24">
        <div class="card-head">
          <div><h3>Tu camino en el club</h3><p>Cada visita y cada canje quedan en tu historia.</p></div>
          <span class="muted small">{{ movimientos().length }} momentos</span>
        </div>
        <div class="table-wrap">
          <table class="data">
            <thead><tr><th>Fecha</th><th>Descripción</th><th>Tipo</th><th class="text-right">Puntos</th></tr></thead>
            <tbody>
              @for (m of movimientos(); track m.id) {
                <tr>
                  <td>{{ fechaCorta(m.fecha) }}</td>
                  <td class="cell-strong">{{ m.descripcion }}</td>
                  <td><span class="tipo" [class.canje]="m.tipo === 'canje'">{{ m.tipo === 'canje' ? 'Canje' : 'Acumulación' }}</span></td>
                  <td class="text-right" [class.pos]="m.puntos > 0" [class.neg]="m.puntos < 0">
                    {{ m.puntos > 0 ? '+' : '' }}{{ m.puntos }}
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="4" class="muted text-center">Aún no tienes movimientos.</td></tr>
              }
            </tbody>
          </table>
        </div>
      </section>

      <section class="rules card mt-24">
        <div class="card-body">
          <h3>¿Cómo funciona?</h3>
          <div class="grid grid-3 mt-16">
            <div class="rule"><span class="material-symbols-rounded">payments</span><p><strong>S/ 1 = 1 punto.</strong> Cada sol consumido suma un punto a tu cuenta.</p></div>
            <div class="rule"><span class="material-symbols-rounded">bolt</span><p><strong>Doble acumulación.</strong> Desde consumos de S/ {{ config().rewards.consumoDobleDesde }} acumulas el doble.</p></div>
            <div class="rule"><span class="material-symbols-rounded">redeem</span><p><strong>Canje flexible.</strong> Usa tus puntos cuando quieras en recompensas disponibles.</p></div>
          </div>
          <p class="hint mt-16">Umbrales de nivel y costos de recompensa son parámetros simulados configurables por el administrador.</p>
        </div>
      </section>
    }
  `,
})
export class ClienteRewardsComponent {
  private readonly data = inject(DataService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly numero = numero;
  readonly fechaCorta = fechaCorta;

  readonly cliente = computed(() => this.data.clientePorId(this.auth.usuario()?.clienteId ?? 'c1'));
  readonly clienteId = computed(() => this.auth.usuario()?.clienteId ?? 'c1');
  readonly puntos = computed(() => this.data.puntosCliente(this.clienteId()));
  readonly nivel = computed(() => this.data.nivelCliente(this.clienteId()));
  readonly siguiente = computed(() => this.data.siguienteNivel(this.clienteId()));
  readonly niveles = computed(() => [...this.data.config().rewards.niveles].sort((a, b) => a.minPuntos - b.minPuntos));
  readonly recompensas = computed(() => this.data.recompensas().filter((r) => r.activo));
  readonly movimientos = computed(() => this.data.movimientosCliente(this.clienteId()));
  readonly config = this.data.config;

  readonly progreso = computed(() => {
    const sig = this.siguiente();
    if (!sig) return 100;
    const actual = this.nivel();
    return Math.max(3, Math.min(100, ((this.puntos() - actual.minPuntos) / (sig.minPuntos - actual.minPuntos)) * 100));
  });

  canjear(id: string, nombre: string, costo: number): void {
    if (!confirm(`¿Canjear "${nombre}" por ${costo} puntos?`)) return;
    const ok = this.data.canjearRecompensa(this.clienteId(), id);
    if (ok) this.toast.exito(`Canje realizado: ${nombre}. Se descontaron ${costo} puntos.`);
    else this.toast.error('No tienes puntos suficientes para este canje.');
  }
}
