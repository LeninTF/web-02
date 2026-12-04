import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { DataService } from '../../core/services/data.service';
import { ToastService } from '../../core/services/toast.service';
import { Barbero } from '../../core/models';
import { isoDate } from '../../data/mock-data';
import { BadgeComponent } from '../../shared/components/badge';
import { ModalComponent } from '../../shared/components/modal';
import { PageHeaderComponent } from '../../shared/components/page-header';
import { fechaCorta, iniciales, soles } from '../../shared/format';

@Component({
  selector: 'app-admin-barberos',
  imports: [ReactiveFormsModule, PageHeaderComponent, ModalComponent, BadgeComponent],
  styleUrl: './barberos.scss',
  template: `
    <app-page-header titulo="Barberos" subtitulo="Equipo, especialidades, comisiones y rendimiento individual.">
      <button type="button" class="btn btn-primary" (click)="abrirNuevo()"><span class="material-symbols-rounded">person_add</span> Nuevo barbero</button>
    </app-page-header>

    <div class="grid grid-3">
      @for (b of data.barberos(); track b.id) {
        <article class="card barber-card">
          <div class="barber-cover" [style.background]="'linear-gradient(135deg, ' + b.color + '33, transparent)'">
            <span class="avatar avatar-lg" [style.background]="b.color">{{ iniciales(b.nombre) }}</span>
            <div class="cover-badges">
              @if (b.esPropietario) { <span class="owner-tag">Propietario</span> }
              <app-badge [estado]="b.activo ? 'activo' : 'inactivo'" [texto]="b.activo ? 'Activo' : 'Inactivo'" />
            </div>
          </div>
          <div class="card-body">
            <div class="row between">
              <div>
                <h3 class="barber-name">{{ b.nombre }}</h3>
                <p class="muted small">{{ b.email }}</p>
              </div>
              <div class="rating"><span class="material-symbols-rounded">star</span>{{ b.rating }}</div>
            </div>
            <div class="specialties">
              @for (e of b.especialidades; track e) { <span class="chip">{{ e }}</span> }
            </div>
            <div class="barber-stats">
              <div><strong>{{ resumen(b.id).completadas }}</strong><small>Atenciones</small></div>
              <div><strong>{{ soles(resumen(b.id).ingresos) }}</strong><small>Ingresos</small></div>
              <div><strong>{{ b.comisionPct }}%</strong><small>Comisión</small></div>
            </div>
            <div class="barber-meta">
              <span class="status-dot" [class.on]="b.disponible"></span>
              {{ b.disponible ? 'Disponible' : 'No disponible' }}
              <span class="dot-sep">·</span>
              Ingresó {{ fechaCorta(b.fechaIngreso) }}
            </div>
            <div class="barber-actions">
              <button type="button" class="btn btn-outline btn-sm" (click)="abrirEditar(b)"><span class="material-symbols-rounded">edit</span> Editar</button>
              <button type="button" class="btn btn-ghost btn-sm" (click)="toggleDisponible(b)">
                <span class="material-symbols-rounded">{{ b.disponible ? 'do_not_disturb_on' : 'check_circle' }}</span>
                {{ b.disponible ? 'No disponible' : 'Disponible' }}
              </button>
            </div>
          </div>
        </article>
      }
    </div>

    <app-modal [open]="modalForm()" [titulo]="editando() ? 'Editar barbero' : 'Nuevo barbero'" subtitulo="Datos profesionales y servicios habilitados." ancho="wide" (cerrar)="modalForm.set(false)">
      <form [formGroup]="form" class="form-grid" (ngSubmit)="guardar()">
        <div class="field full"><label>Nombre completo</label><input type="text" formControlName="nombre" placeholder="Ej. Carlos Mendoza" /></div>
        <div class="field"><label>Email</label><input type="email" formControlName="email" /></div>
        <div class="field"><label>Teléfono</label><input type="tel" formControlName="telefono" /></div>
        <div class="field"><label>Comisión (%)</label><input type="number" min="0" max="100" formControlName="comisionPct" /></div>
        <div class="field"><label>Fecha de ingreso</label><input type="date" formControlName="fechaIngreso" /></div>
        <div class="field full"><label>Especialidades (separadas por coma)</label><input type="text" formControlName="especialidades" placeholder="Fade, barba, diseño" /></div>
        <div class="field full">
          <label>Servicios habilitados</label>
          <div class="service-select">
            @for (s of data.servicios(); track s.id) {
              <button type="button" class="service-toggle" [class.active]="seleccionados().includes(s.id)" (click)="toggleServicio(s.id)">
                <span class="material-symbols-rounded" [style.color]="s.color">{{ s.icono }}</span>
                {{ s.nombre }}
              </button>
            }
          </div>
        </div>
        <div class="field full">
          <div class="row gap-16 wrap">
            <label class="check-inline"><input type="checkbox" formControlName="activo" /> Activo</label>
            <label class="check-inline"><input type="checkbox" formControlName="disponible" /> Disponible para reservas</label>
            <label class="check-inline"><input type="checkbox" formControlName="esPropietario" /> Es propietario</label>
          </div>
        </div>
      </form>
      <div modalFooter class="row end gap-8">
        <button type="button" class="btn btn-ghost" (click)="modalForm.set(false)">Cancelar</button>
        <button type="button" class="btn btn-primary" (click)="guardar()">{{ editando() ? 'Guardar cambios' : 'Crear barbero' }}</button>
      </div>
    </app-modal>
  `,
})
export class AdminBarberosComponent {
  readonly data = inject(DataService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly soles = soles;
  readonly fechaCorta = fechaCorta;
  readonly iniciales = iniciales;

  readonly modalForm = signal(false);
  readonly editando = signal<Barbero | null>(null);
  readonly seleccionados = signal<string[]>([]);

  readonly form = this.fb.group({
    nombre: [''],
    email: [''],
    telefono: [''],
    comisionPct: [50],
    fechaIngreso: [''],
    especialidades: [''],
    activo: [true],
    disponible: [true],
    esPropietario: [false],
  });

  private readonly rango = computed(() => {
    const hoyDate = new Date(`${this.data.hoy()}T00:00:00`);
    return { desde: isoDate(new Date(hoyDate.getFullYear(), hoyDate.getMonth(), 1)), hasta: this.data.hoy() };
  });
  private readonly resumenes = computed(() => this.data.resumenBarberos(this.rango().desde, this.rango().hasta));

  resumen(id: string): { completadas: number; ingresos: number; comision: number; citas: number } {
    return this.resumenes().find((r) => r.barberoId === id) ?? { barberoId: id, citas: 0, completadas: 0, ingresos: 0, comision: 0 };
  }

  toggleServicio(id: string): void {
    this.seleccionados.update((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  }

  abrirNuevo(): void {
    this.editando.set(null);
    this.form.reset({
      nombre: '',
      email: '',
      telefono: '',
      comisionPct: 50,
      fechaIngreso: this.data.hoy(),
      especialidades: '',
      activo: true,
      disponible: true,
      esPropietario: false,
    });
    this.seleccionados.set(this.data.servicios().filter((s) => s.activo).map((s) => s.id));
    this.modalForm.set(true);
  }

  abrirEditar(b: Barbero): void {
    this.editando.set(b);
    this.form.reset({
      nombre: b.nombre,
      email: b.email,
      telefono: b.telefono,
      comisionPct: b.comisionPct,
      fechaIngreso: b.fechaIngreso,
      especialidades: b.especialidades.join(', '),
      activo: b.activo,
      disponible: b.disponible,
      esPropietario: b.esPropietario ?? false,
    });
    this.seleccionados.set([...b.serviciosIds]);
    this.modalForm.set(true);
  }

  toggleDisponible(b: Barbero): void {
    this.data.guardarBarbero({ ...b, disponible: !b.disponible });
    this.toast.exito(`${b.nombre} ahora está ${b.disponible ? 'no disponible' : 'disponible'}.`);
  }

  guardar(): void {
    const v = this.form.getRawValue();
    if (!v.nombre?.trim() || !v.email?.trim()) {
      this.toast.error('Nombre y email son obligatorios.');
      return;
    }
    const actual = this.editando();
    const colores = ['#7c8a7a', '#9e7c5f', '#5f7f9e', '#8a6f9e'];
    const barbero: Barbero = {
      id: actual?.id ?? 'b' + Date.now().toString(36),
      nombre: v.nombre.trim(),
      email: v.email.trim(),
      telefono: v.telefono?.trim() ?? '',
      especialidades: (v.especialidades ?? '').split(',').map((e) => e.trim()).filter(Boolean),
      serviciosIds: this.seleccionados(),
      activo: !!v.activo,
      disponible: !!v.disponible,
      comisionPct: Number(v.comisionPct) || 0,
      color: actual?.color ?? colores[this.data.barberos().length % colores.length],
      fechaIngreso: v.fechaIngreso || this.data.hoy(),
      rating: actual?.rating ?? 5,
      esPropietario: !!v.esPropietario,
    };
    this.data.guardarBarbero(barbero);

    this.toast.exito(actual ? 'Barbero actualizado.' : 'Barbero creado.');
    this.modalForm.set(false);
  }
}
