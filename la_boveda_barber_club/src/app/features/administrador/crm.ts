import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { DataService } from '../../core/services/data.service';
import { ToastService } from '../../core/services/toast.service';
import { Recompensa } from '../../core/models';
import { BadgeComponent } from '../../shared/components/badge';
import { EmptyStateComponent } from '../../shared/components/empty-state';
import { ModalComponent } from '../../shared/components/modal';
import { PageHeaderComponent } from '../../shared/components/page-header';
import { StatCardComponent } from '../../shared/components/stat-card';
import { fechaCorta, iniciales, numero, soles } from '../../shared/format';

@Component({
  selector: 'app-admin-crm',
  imports: [ReactiveFormsModule, PageHeaderComponent, ModalComponent, BadgeComponent, EmptyStateComponent, StatCardComponent],
  styleUrl: './crm.scss',
  template: `
    <app-page-header titulo="CRM y fidelización" subtitulo="Segmentos, recompensas, campañas y clientes en riesgo.">
      <div class="row gap-8">
        <button type="button" class="btn btn-outline" (click)="abrirRecompensa()"><span class="material-symbols-rounded">card_giftcard</span> Nueva recompensa</button>
        <button type="button" class="btn btn-primary" (click)="abrirCampana()"><span class="material-symbols-rounded">campaign</span> Nueva campaña</button>
      </div>
    </app-page-header>

    <div class="grid grid-4">
      <app-stat-card icon="group" [value]="data.clientes().length + ''" sub="Base total" label="Clientes" accent="blue" />
      <app-stat-card icon="workspace_premium" [value]="premium() + ''" sub="VIP y alto valor" label="Clientes premium" accent="violet" />
      <app-stat-card icon="card_giftcard" [value]="data.recompensas().filter((r) => r.activo).length + ''" sub="Disponibles para canje" label="Recompensas activas" accent="gold" />
      <app-stat-card icon="person_off" [value]="inactivos().length + ''" sub="Requieren reactivación" label="En riesgo" accent="red" />
    </div>

    <section class="card mt-24">
      <div class="card-head"><div><h3>Segmentación de clientes</h3><p>Distribución automática según comportamiento</p></div></div>
      <div class="card-body">
        <div class="segments">
          @for (s of segmentos(); track s.segmento) {
            <div class="segment-card">
              <div class="seg-top">
                <app-badge [estado]="s.segmento" />
                <strong>{{ numero(s.cantidad) }}</strong>
              </div>
              <div class="seg-bar"><span [style.width.%]="pctSegmento(s.cantidad)"></span></div>
              <small class="muted">{{ pct(s.cantidad) }}% de la base</small>
            </div>
          }
        </div>
      </div>
    </section>

    <div class="split mt-24">
      <section class="card">
        <div class="card-head"><div><h3>Catálogo de recompensas</h3><p>Programa de puntos</p></div></div>
        <div class="table-wrap">
          <table class="data">
            <thead><tr><th>Recompensa</th><th class="text-right">Costo</th><th>Estado</th><th class="text-right">Acciones</th></tr></thead>
            <tbody>
              @for (r of data.recompensas(); track r.id) {
                <tr>
                  <td>
                    <div class="rw-cell">
                      <span class="rw-ico"><span class="material-symbols-rounded">{{ r.icono }}</span></span>
                      <div class="cell-stack"><strong>{{ r.nombre }}</strong><small class="muted">{{ r.descripcion }}</small></div>
                    </div>
                  </td>
                  <td class="text-right"><span class="pts">{{ numero(r.costoPuntos) }} pts</span></td>
                  <td><app-badge [estado]="r.activo ? 'activo' : 'inactivo'" [texto]="r.activo ? 'Activa' : 'Pausada'" /></td>
                  <td>
                    <div class="row-actions">
                      <button type="button" class="icon-btn" [title]="r.activo ? 'Pausar' : 'Activar'" (click)="toggleRecompensa(r)"><span class="material-symbols-rounded">{{ r.activo ? 'pause' : 'play_arrow' }}</span></button>
                      <button type="button" class="icon-btn" title="Editar" (click)="editarRecompensa(r)"><span class="material-symbols-rounded">edit</span></button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>

      <section class="card">
        <div class="card-head"><div><h3>Clientes en riesgo</h3><p>Sin visitas recientes</p></div></div>
        <div class="card-body">
          @for (c of inactivos().slice(0, 6); track c.id) {
            <div class="risk-row">
              <span class="avatar avatar-sm" [style.background]="c.avatarColor">{{ iniciales(c.nombre) }}</span>
              <div class="risk-info"><strong>{{ c.nombre }}</strong><small class="muted">{{ data.statsCliente(c.id).visitas }} visitas · {{ soles(data.statsCliente(c.id).gasto) }}</small></div>
              <button type="button" class="btn btn-ghost btn-sm" (click)="campanaPara(c.nombre)">Reactivar</button>
            </div>
          } @empty {
            <p class="muted text-center" style="padding:14px 0">Todos los clientes están activos.</p>
          }
        </div>
      </section>
    </div>

    <section class="card mt-24">
      <div class="card-head"><div><h3>Campañas</h3><p>Comunicaciones y promociones</p></div></div>
      <div class="table-wrap">
        <table class="data">
          <thead><tr><th>Campaña</th><th>Segmento</th><th class="hide-sm">Mensaje</th><th class="text-center">Destinatarios</th><th>Fecha</th><th>Estado</th></tr></thead>
          <tbody>
            @for (c of data.campanas(); track c.id) {
              <tr>
                <td class="cell-strong">{{ c.nombre }}</td>
                <td><app-badge [estado]="c.segmento" /></td>
                <td class="hide-sm muted">{{ c.mensaje }}</td>
                <td class="text-center">{{ numero(c.destinatarios) }}</td>
                <td class="muted">{{ fechaCorta(c.fecha) }}</td>
                <td><app-badge [estado]="c.estado" /></td>
              </tr>
            } @empty {
              <tr><td colspan="6"><app-empty-state icono="campaign" titulo="Sin campañas" mensaje="Crea tu primera campaña de fidelización." /></td></tr>
            }
          </tbody>
        </table>
      </div>
    </section>

    <app-modal [open]="modalRecompensa()" [titulo]="recompensaEditando() ? 'Editar recompensa' : 'Nueva recompensa'" subtitulo="Define el costo en puntos y el beneficio." (cerrar)="modalRecompensa.set(false)">
      <form [formGroup]="formRecompensa" class="form-grid">
        <div class="field full"><label>Nombre</label><input type="text" formControlName="nombre" placeholder="Ej. Corte gratis" /></div>
        <div class="field full"><label>Descripción</label><input type="text" formControlName="descripcion" /></div>
        <div class="field"><label>Costo en puntos</label><input type="number" min="10" step="10" formControlName="costoPuntos" /></div>
        <div class="field"><label>Icono</label>
          <select formControlName="icono">
            @for (i of iconos; track i) { <option [value]="i">{{ i }}</option> }
          </select>
        </div>
        <div class="field full"><label class="check-inline"><input type="checkbox" formControlName="activo" /> Recompensa activa</label></div>
      </form>
      <div modalFooter class="row end gap-8">
        <button type="button" class="btn btn-ghost" (click)="modalRecompensa.set(false)">Cancelar</button>
        <button type="button" class="btn btn-primary" (click)="guardarRecompensa()">Guardar</button>
      </div>
    </app-modal>

    <app-modal [open]="modalCampana()" titulo="Nueva campaña" subtitulo="Envía un mensaje segmentado a tus clientes." (cerrar)="modalCampana.set(false)">
      <form [formGroup]="formCampana" class="form-grid">
        <div class="field full"><label>Nombre de la campaña</label><input type="text" formControlName="nombre" placeholder="Ej. Reactivación de clientes" /></div>
        <div class="field"><label>Segmento</label>
          <select formControlName="segmento">
            <option value="Todos">Todos</option>
            @for (s of segmentos(); track s.segmento) { <option [value]="s.segmento">{{ s.segmento }}</option> }
          </select>
        </div>
        <div class="field"><label>Fecha</label><input type="date" formControlName="fecha" /></div>
        <div class="field full"><label>Mensaje</label><textarea formControlName="mensaje" rows="3" placeholder="Hola… te extrañamos en La Bóveda"></textarea></div>
        <div class="field full"><label>Estado</label>
          <select formControlName="estado">
            <option value="programada">Programada</option>
            <option value="enviada">Enviar ahora</option>
            <option value="borrador">Borrador</option>
          </select>
        </div>
        <div class="form-note full"><span class="material-symbols-rounded">group</span>{{ destinatarios() }} destinatarios estimados</div>
      </form>
      <div modalFooter class="row end gap-8">
        <button type="button" class="btn btn-ghost" (click)="modalCampana.set(false)">Cancelar</button>
        <button type="button" class="btn btn-primary" (click)="guardarCampana()">{{ formCampana.get('estado')?.value === 'enviada' ? 'Enviar campaña' : 'Crear campaña' }}</button>
      </div>
    </app-modal>
  `,
})
export class AdminCrmComponent {
  readonly data = inject(DataService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly numero = numero;
  readonly soles = soles;
  readonly fechaCorta = fechaCorta;
  readonly iniciales = iniciales;
  readonly iconos = ['card_giftcard', 'content_cut', 'spa', 'local_cafe', 'discount', 'workspace_premium'];

  readonly modalRecompensa = signal(false);
  readonly recompensaEditando = signal<Recompensa | null>(null);
  readonly modalCampana = signal(false);

  readonly formRecompensa = this.fb.group({
    nombre: [''],
    descripcion: [''],
    costoPuntos: [100],
    icono: ['card_giftcard'],
    activo: [true],
  });

  readonly formCampana = this.fb.group({
    nombre: [''],
    segmento: ['Todos'],
    mensaje: [''],
    fecha: [this.data.hoy()],
    estado: ['programada'],
  });

  readonly segmentos = computed(() =>
    this.data.clientesPorSegmento().sort((a, b) => b.cantidad - a.cantidad),
  );
  readonly maxSegmento = computed(() => Math.max(1, ...this.segmentos().map((s) => s.cantidad)));
  readonly premium = computed(() =>
    this.data.clientes().filter((c) => ['VIP', 'Alto valor'].includes(this.data.segmentoCliente(c.id))).length,
  );
  readonly inactivos = computed(() => this.data.clientesInactivos());

  destinatarios(): number {
    const seg = this.formCampana.get('segmento')?.value;
    if (!seg || seg === 'Todos') return this.data.clientes().length;
    return this.data.clientes().filter((c) => this.data.segmentoCliente(c.id) === seg).length;
  }

  pctSegmento(cantidad: number): number {
    return (cantidad / this.maxSegmento()) * 100;
  }
  pct(cantidad: number): number {
    return Math.round((cantidad / Math.max(1, this.data.clientes().length)) * 100);
  }

  toggleRecompensa(r: Recompensa): void {
    this.data.guardarRecompensa({ ...r, activo: !r.activo });
    this.toast.exito(`Recompensa ${r.activo ? 'pausada' : 'activada'}.`);
  }

  abrirRecompensa(): void {
    this.recompensaEditando.set(null);
    this.formRecompensa.reset({ nombre: '', descripcion: '', costoPuntos: 100, icono: 'card_giftcard', activo: true });
    this.modalRecompensa.set(true);
  }

  editarRecompensa(r: Recompensa): void {
    this.recompensaEditando.set(r);
    this.formRecompensa.reset({
      nombre: r.nombre,
      descripcion: r.descripcion,
      costoPuntos: r.costoPuntos,
      icono: r.icono,
      activo: r.activo,
    });
    this.modalRecompensa.set(true);
  }

  guardarRecompensa(): void {
    const v = this.formRecompensa.getRawValue();
    if (!v.nombre?.trim()) {
      this.toast.error('El nombre de la recompensa es obligatorio.');
      return;
    }
    const actual = this.recompensaEditando();
    this.data.guardarRecompensa({
      id: actual?.id ?? '',
      nombre: v.nombre.trim(),
      descripcion: v.descripcion?.trim() ?? '',
      costoPuntos: Number(v.costoPuntos) || 0,
      icono: v.icono ?? 'card_giftcard',
      activo: !!v.activo,
    });
    this.toast.exito(actual ? 'Recompensa actualizada.' : 'Recompensa creada.');
    this.modalRecompensa.set(false);
  }

  campanaPara(nombre: string): void {
    this.abrirCampana();
    this.formCampana.patchValue({
      nombre: `Reactivación de ${nombre}`,
      segmento: 'Inactivo',
      mensaje: `Hola ${nombre.split(' ')[0]}, te extrañamos en La Bóveda. Agenda tu próxima visita y recibe un beneficio especial.`,
    });
  }

  abrirCampana(): void {
    this.formCampana.reset({
      nombre: '',
      segmento: 'Todos',
      mensaje: '',
      fecha: this.data.hoy(),
      estado: 'programada',
    });
    this.modalCampana.set(true);
  }

  guardarCampana(): void {
    const v = this.formCampana.getRawValue();
    if (!v.nombre?.trim() || !v.mensaje?.trim()) {
      this.toast.error('Nombre y mensaje son obligatorios.');
      return;
    }
    this.data.crearCampana({
      nombre: v.nombre.trim(),
      segmento: v.segmento ?? 'Todos',
      mensaje: v.mensaje.trim(),
      fecha: v.fecha || this.data.hoy(),
      destinatarios: this.destinatarios(),
      estado: (v.estado ?? 'programada') as 'programada' | 'enviada' | 'borrador',
    });
    this.toast.exito(v.estado === 'enviada' ? 'Campaña enviada (simulación).' : 'Campaña creada.');
    this.modalCampana.set(false);
  }
}
