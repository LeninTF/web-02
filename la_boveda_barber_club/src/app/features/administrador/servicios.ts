import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { DataService } from '../../core/services/data.service';
import { ToastService } from '../../core/services/toast.service';
import { Servicio } from '../../core/models';
import { isoDate } from '../../data/mock-data';
import { BadgeComponent } from '../../shared/components/badge';
import { ModalComponent } from '../../shared/components/modal';
import { PageHeaderComponent } from '../../shared/components/page-header';
import { StatCardComponent } from '../../shared/components/stat-card';
import { soles } from '../../shared/format';

@Component({
  selector: 'app-admin-servicios',
  imports: [ReactiveFormsModule, PageHeaderComponent, ModalComponent, BadgeComponent, StatCardComponent],
  styleUrl: './servicios.scss',
  template: `
    <app-page-header titulo="Servicios" subtitulo="Catálogo, precios, duración y configuración del Servicio VIP.">
      <button type="button" class="btn btn-primary" (click)="abrirNuevo()"><span class="material-symbols-rounded">add</span> Nuevo servicio</button>
    </app-page-header>

    <div class="grid grid-4">
      <app-stat-card icon="list_alt" [value]="data.servicios().length + ''" sub="En el catálogo" label="Servicios" accent="blue" />
      <app-stat-card icon="check_circle" [value]="activos() + ''" sub="Visibles al cliente" label="Activos" accent="green" />
      <app-stat-card icon="payments" [value]="soles(promedio())" sub="Precio promedio" label="Ticket base" accent="gold" />
      <app-stat-card icon="trending_up" [value]="masSolicitado()" sub="Mayor demanda" label="Más solicitado" accent="violet" />
    </div>

    <section class="card mt-24">
      <div class="table-wrap">
        <table class="data">
          <thead><tr><th>Servicio</th><th>Categoría</th><th>Duración</th><th>Precio</th><th class="text-center">Realizados</th><th>Estado</th><th class="text-right">Acciones</th></tr></thead>
          <tbody>
            @for (s of data.servicios(); track s.id) {
              <tr>
                <td>
                  <div class="svc-cell">
                    <span class="svc-icon" [style.color]="s.color" [style.background]="s.color + '1f'"><span class="material-symbols-rounded">{{ s.icono }}</span></span>
                    <div class="cell-stack">
                      <strong>{{ s.nombre }} @if (s.precioConfigurable) { <span class="config-tag">Configurable</span> }</strong>
                      <small class="muted">{{ s.descripcion }}</small>
                    </div>
                  </div>
                </td>
                <td><span class="chip">{{ s.categoria }}</span></td>
                <td>{{ s.duracionMin }} min</td>
                <td class="price">{{ soles(s.precio) }}</td>
                <td class="text-center">{{ veces(s.id) }}</td>
                <td><app-badge [estado]="s.activo ? 'activo' : 'inactivo'" [texto]="s.activo ? 'Activo' : 'Oculto'" /></td>
                <td>
                  <div class="row-actions">
                    <button type="button" class="icon-btn" [title]="s.activo ? 'Ocultar' : 'Activar'" (click)="toggle(s)"><span class="material-symbols-rounded">{{ s.activo ? 'visibility_off' : 'visibility' }}</span></button>
                    <button type="button" class="icon-btn" title="Editar" (click)="abrirEditar(s)"><span class="material-symbols-rounded">edit</span></button>
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </section>

    <app-modal [open]="modalForm()" [titulo]="editando() ? 'Editar servicio' : 'Nuevo servicio'" subtitulo="La información se refleja en el catálogo del cliente." (cerrar)="modalForm.set(false)">
      <form [formGroup]="form" class="form-grid" (ngSubmit)="guardar()">
        <div class="field full"><label>Nombre</label><input type="text" formControlName="nombre" placeholder="Ej. Corte Premium" /></div>
        <div class="field full"><label>Descripción</label><input type="text" formControlName="descripcion" placeholder="Breve descripción del servicio" /></div>
        <div class="field"><label>Categoría</label>
          <select formControlName="categoria">
            @for (c of categorias; track c) { <option [value]="c">{{ c }}</option> }
          </select>
        </div>
        <div class="field"><label>Duración (min)</label><input type="number" min="15" step="5" formControlName="duracionMin" /></div>
        <div class="field"><label>Precio (S/)</label><input type="number" min="0" step="1" formControlName="precio" /></div>
        <div class="field"><label>Icono</label>
          <select formControlName="icono">
            @for (i of iconos; track i) { <option [value]="i">{{ i }}</option> }
          </select>
        </div>
        <div class="field"><label>Color</label><input type="color" formControlName="color" /></div>
        <div class="field">
          <label>Estado</label>
          <div class="row gap-16" style="padding-top:8px">
            <label class="check-inline"><input type="checkbox" formControlName="activo" /> Activo</label>
            <label class="check-inline"><input type="checkbox" formControlName="precioConfigurable" /> Precio configurable</label>
          </div>
        </div>
        @if (form.get('precioConfigurable')?.value) {
          <div class="form-note full"><span class="material-symbols-rounded">info</span>Servicio VIP: el barbero podrá ajustar el precio al registrar la atención.</div>
        }
      </form>
      <div modalFooter class="row end gap-8">
        <button type="button" class="btn btn-ghost" (click)="modalForm.set(false)">Cancelar</button>
        <button type="button" class="btn btn-primary" (click)="guardar()">{{ editando() ? 'Guardar cambios' : 'Crear servicio' }}</button>
      </div>
    </app-modal>
  `,
})
export class AdminServiciosComponent {
  readonly data = inject(DataService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly soles = soles;
  readonly categorias = ['Corte', 'Barba', 'Facial', 'Combo', 'VIP'];
  readonly iconos = ['content_cut', 'face', 'face_retouching_natural', 'spa', 'diamond', 'auto_awesome', 'brush', 'dry_cleaning'];

  readonly modalForm = signal(false);
  readonly editando = signal<Servicio | null>(null);

  readonly form = this.fb.group({
    nombre: [''],
    descripcion: [''],
    categoria: ['Corte'],
    duracionMin: [30],
    precio: [25],
    icono: ['content_cut'],
    color: ['#c9a15b'],
    activo: [true],
    precioConfigurable: [false],
  });

  readonly activos = computed(() => this.data.servicios().filter((s) => s.activo).length);
  readonly promedio = computed(() => {
    const s = this.data.servicios();
    return s.length ? s.reduce((a, x) => a + x.precio, 0) / s.length : 0;
  });
  readonly masSolicitado = computed(() => {
    const t = this.data.topServicios(isoDate(new Date(new Date().setFullYear(new Date().getFullYear() - 1))), this.data.hoy());
    return t[0]?.nombre ?? '—';
  });

  veces(id: string): number {
    return this.data.atenciones().filter((a) => a.servicioId === id).length;
  }

  toggle(s: Servicio): void {
    this.data.guardarServicio({ ...s, activo: !s.activo });
    this.toast.exito(`Servicio ${s.activo ? 'oculto' : 'activado'}.`);
  }

  abrirNuevo(): void {
    this.editando.set(null);
    this.form.reset({
      nombre: '', descripcion: '', categoria: 'Corte', duracionMin: 30, precio: 25,
      icono: 'content_cut', color: '#c9a15b', activo: true, precioConfigurable: false,
    });
    this.modalForm.set(true);
  }

  abrirEditar(s: Servicio): void {
    this.editando.set(s);
    this.form.reset({
      nombre: s.nombre, descripcion: s.descripcion, categoria: s.categoria, duracionMin: s.duracionMin,
      precio: s.precio, icono: s.icono, color: s.color, activo: s.activo, precioConfigurable: s.precioConfigurable ?? false,
    });
    this.modalForm.set(true);
  }

  guardar(): void {
    const v = this.form.getRawValue();
    if (!v.nombre?.trim()) {
      this.toast.error('El nombre del servicio es obligatorio.');
      return;
    }
    const actual = this.editando();
    const servicio: Servicio = {
      id: actual?.id ?? '',
      nombre: v.nombre.trim(),
      descripcion: v.descripcion?.trim() ?? '',
      duracionMin: Number(v.duracionMin) || 30,
      precio: Number(v.precio) || 0,
      activo: !!v.activo,
      categoria: v.categoria ?? 'Corte',
      icono: v.icono ?? 'content_cut',
      color: v.color ?? '#c9a15b',
      precioConfigurable: !!v.precioConfigurable,
    };
    this.data.guardarServicio(servicio);
    this.toast.exito(actual ? 'Servicio actualizado.' : 'Servicio creado.');
    this.modalForm.set(false);
  }
}
