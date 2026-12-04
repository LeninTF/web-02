import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { DataService } from '../../core/services/data.service';
import { ToastService } from '../../core/services/toast.service';
import { Cliente } from '../../core/models';
import { BadgeComponent } from '../../shared/components/badge';
import { EmptyStateComponent } from '../../shared/components/empty-state';
import { ModalComponent } from '../../shared/components/modal';
import { PageHeaderComponent } from '../../shared/components/page-header';
import { StatCardComponent } from '../../shared/components/stat-card';
import { fechaCorta, fechaHora, iniciales, soles } from '../../shared/format';

@Component({
  selector: 'app-admin-clientes',
  imports: [ReactiveFormsModule, PageHeaderComponent, ModalComponent, BadgeComponent, EmptyStateComponent, StatCardComponent],
  styleUrl: './clientes.scss',
  template: `
    <app-page-header titulo="Clientes" subtitulo="Base de clientes, segmentación y valor de cada visita.">
      <button type="button" class="btn btn-primary" (click)="abrirNuevo()"><span class="material-symbols-rounded">person_add</span> Nuevo cliente</button>
    </app-page-header>

    <div class="grid grid-4">
      <app-stat-card icon="group" [value]="data.clientes().length + ''" sub="Registrados" label="Total clientes" accent="blue" />
      <app-stat-card icon="fiber_new" [value]="contarSegmento('Nuevo') + ''" sub="Sin historial" label="Nuevos" accent="gold" />
      <app-stat-card icon="workspace_premium" [value]="vipTotal() + ''" sub="VIP y alto valor" label="Clientes premium" accent="violet" />
      <app-stat-card icon="person_off" [value]="data.clientesInactivos().length + ''" sub="+60 días sin visita" label="Inactivos" accent="red" />
    </div>

    <section class="card mt-24">
      <div class="card-body">
        <div class="filters">
          <div class="field grow"><label>Buscar</label><input type="search" placeholder="Nombre, email o teléfono…" [value]="busqueda()" (input)="busqueda.set($any($event.target).value)" /></div>
          <div class="field"><label>Segmento</label>
            <select [value]="segmento()" (change)="segmento.set($any($event.target).value)">
              <option value="todos">Todos</option>
              <option value="Nuevo">Nuevo</option>
              <option value="Frecuente">Frecuente</option>
              <option value="VIP">VIP</option>
              <option value="Alto valor">Alto valor</option>
              <option value="Inactivo">Inactivo</option>
            </select>
          </div>
        </div>
      </div>
      <div class="table-wrap">
        <table class="data">
          <thead>
            <tr><th>Cliente</th><th class="hide-sm">Teléfono</th><th class="hide-md">Registro</th><th class="text-center">Visitas</th><th class="text-right">Gasto</th><th class="hide-sm">Última visita</th><th>Segmento</th><th class="text-right">Acciones</th></tr>
          </thead>
          <tbody>
            @for (c of filtrados(); track c.id) {
              <tr>
                <td>
                  <div class="user-cell">
                    <span class="avatar avatar-sm" [style.background]="c.avatarColor">{{ iniciales(c.nombre) }}</span>
                    <div class="cell-stack"><strong>{{ c.nombre }}</strong><small class="muted">{{ c.email }}</small></div>
                  </div>
                </td>
                <td class="hide-sm">{{ c.telefono }}</td>
                <td class="hide-md muted">{{ fechaCorta(c.fechaRegistro) }}</td>
                <td class="text-center">{{ stats(c.id).visitas }}</td>
                <td class="text-right price">{{ soles(stats(c.id).gasto) }}</td>
                <td class="hide-sm muted">{{ stats(c.id).ultimaVisita ? fechaCorta(stats(c.id).ultimaVisita!) : '—' }}</td>
                <td><app-badge [estado]="stats(c.id).segmento" /></td>
                <td>
                  <div class="row-actions">
                    <button type="button" class="icon-btn" title="Ver ficha" (click)="ver(c)"><span class="material-symbols-rounded">visibility</span></button>
                    <button type="button" class="icon-btn" title="Editar" (click)="abrirEditar(c)"><span class="material-symbols-rounded">edit</span></button>
                  </div>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="8"><app-empty-state icono="group_off" titulo="Sin clientes" mensaje="No se encontraron clientes con esos criterios." /></td></tr>
            }
          </tbody>
        </table>
      </div>
    </section>

    <app-modal [open]="modalForm()" [titulo]="editando() ? 'Editar cliente' : 'Nuevo cliente'" subtitulo="Datos de contacto y preferencias del cliente." (cerrar)="modalForm.set(false)">
      <form [formGroup]="form" class="form-grid" (ngSubmit)="guardar()">
        <div class="field full"><label>Nombre completo</label><input type="text" formControlName="nombre" placeholder="Ej. Diego Ramírez" /></div>
        <div class="field"><label>Email</label><input type="email" formControlName="email" placeholder="correo@ejemplo.com" /></div>
        <div class="field"><label>Teléfono</label><input type="tel" formControlName="telefono" placeholder="+51 999 999 999" /></div>
        <div class="field full"><label>Preferencias (separadas por coma)</label><input type="text" formControlName="preferencias" placeholder="Fade, barba corta, sin máquina" /></div>
        <div class="field full"><label>Notas internas</label><textarea formControlName="notas" rows="3" placeholder="Observaciones del cliente…"></textarea></div>
      </form>
      <div modalFooter class="row end gap-8">
        <button type="button" class="btn btn-ghost" (click)="modalForm.set(false)">Cancelar</button>
        <button type="button" class="btn btn-primary" (click)="guardar()">{{ editando() ? 'Guardar cambios' : 'Registrar cliente' }}</button>
      </div>
    </app-modal>

    <app-modal [open]="!!detalle()" titulo="Ficha del cliente" subtitulo="Historial y valor generado" ancho="wide" [conFooter]="false" (cerrar)="detalle.set(null)">
      @if (detalle(); as c) {
        <div class="detail-head">
          <span class="avatar avatar-lg" [style.background]="c.avatarColor">{{ iniciales(c.nombre) }}</span>
          <div class="detail-info">
            <div class="row wrap"><h3>{{ c.nombre }}</h3><app-badge [estado]="stats(c.id).segmento" /></div>
            <p class="muted">{{ c.email }} · {{ c.telefono }}</p>
            <div class="row gap-8 wrap">
              <span class="mini-stat"><strong>{{ stats(c.id).visitas }}</strong> visitas</span>
              <span class="mini-stat"><strong>{{ soles(stats(c.id).gasto) }}</strong> gastado</span>
              <span class="mini-stat"><strong>{{ stats(c.id).puntos }}</strong> puntos</span>
              <span class="mini-stat">Nivel <strong>{{ stats(c.id).nivel }}</strong></span>
            </div>
          </div>
          <button type="button" class="btn btn-outline btn-sm" (click)="abrirEditar(c); detalle.set(null)"><span class="material-symbols-rounded">edit</span> Editar</button>
        </div>

        @if (c.preferencias?.length) {
          <div class="detail-block">
            <p class="eyebrow">Preferencias</p>
            <div class="chips mt-8">@for (p of c.preferencias; track p) { <span class="chip">{{ p }}</span> }</div>
          </div>
        }
        @if (c.notas) {
          <div class="detail-block"><p class="eyebrow">Notas</p><p class="note">{{ c.notas }}</p></div>
        }

        <div class="detail-block">
          <p class="eyebrow">Últimas visitas</p>
          <div class="table-wrap mt-8">
            <table class="data">
              <thead><tr><th>Servicio</th><th>Barbero</th><th>Fecha</th><th class="text-right">Total</th></tr></thead>
              <tbody>
                @for (a of historial(c.id); track a.id) {
                  <tr><td class="cell-strong">{{ a.servicioNombre }}</td><td>{{ barberoNombre(a.barberoId) }}</td><td>{{ fechaCorta(a.fin) }}</td><td class="text-right price">{{ soles(a.importeTotal) }}</td></tr>
                } @empty {
                  <tr><td colspan="4" class="muted text-center">Sin visitas registradas.</td></tr>
                }
              </tbody>
            </table>
          </div>
        </div>
        <p class="muted small">Registrado el {{ fechaHora(c.fechaRegistro) }}.</p>
      }
    </app-modal>
  `,
})
export class AdminClientesComponent {
  readonly data = inject(DataService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly soles = soles;
  readonly fechaCorta = fechaCorta;
  readonly fechaHora = fechaHora;
  readonly iniciales = iniciales;

  readonly busqueda = signal('');
  readonly segmento = signal('todos');
  readonly modalForm = signal(false);
  readonly editando = signal<Cliente | null>(null);
  readonly detalle = signal<Cliente | null>(null);

  readonly form = this.fb.group({
    nombre: [''],
    email: [''],
    telefono: [''],
    preferencias: [''],
    notas: [''],
  });

  private readonly colores = ['#7c8a7a', '#9e7c5f', '#5f7f9e', '#8a6f9e', '#a17b52', '#6f8a86'];

  readonly filtrados = computed(() => {
    const q = this.busqueda().trim().toLowerCase();
    const seg = this.segmento();
    return this.data
      .clientes()
      .filter((c) => !q || `${c.nombre} ${c.email} ${c.telefono}`.toLowerCase().includes(q))
      .filter((c) => seg === 'todos' || this.data.segmentoCliente(c.id) === seg)
      .sort((a, b) => a.nombre.localeCompare(b.nombre));
  });

  stats(id: string) {
    return this.data.statsCliente(id);
  }
  barberoNombre(id: string): string {
    return this.data.barberoPorId(id)?.nombre ?? 'Barbero';
  }
  historial(id: string) {
    return this.data
      .atenciones()
      .filter((a) => a.clienteId === id)
      .sort((a, b) => b.fin.localeCompare(a.fin))
      .slice(0, 6);
  }
  contarSegmento(seg: string): number {
    return this.data.clientes().filter((c) => this.data.segmentoCliente(c.id) === seg).length;
  }
  vipTotal(): number {
    return this.data.clientes().filter((c) => ['VIP', 'Alto valor'].includes(this.data.segmentoCliente(c.id))).length;
  }

  abrirNuevo(): void {
    this.editando.set(null);
    this.form.reset({ nombre: '', email: '', telefono: '', preferencias: '', notas: '' });
    this.modalForm.set(true);
  }

  abrirEditar(c: Cliente): void {
    this.editando.set(c);
    this.form.reset({
      nombre: c.nombre,
      email: c.email,
      telefono: c.telefono,
      preferencias: (c.preferencias ?? []).join(', '),
      notas: c.notas ?? '',
    });
    this.modalForm.set(true);
  }

  ver(c: Cliente): void {
    this.detalle.set(c);
  }

  guardar(): void {
    const v = this.form.getRawValue();
    if (!v.nombre?.trim() || !v.email?.trim() || !v.telefono?.trim()) {
      this.toast.error('Nombre, email y teléfono son obligatorios.');
      return;
    }
    const actual = this.editando();
    const cliente: Cliente = {
      id: actual?.id ?? '',
      nombre: v.nombre.trim(),
      email: v.email.trim(),
      telefono: v.telefono.trim(),
      fechaRegistro: actual?.fechaRegistro ?? this.data.hoy(),
      avatarColor: actual?.avatarColor ?? this.colores[this.data.clientes().length % this.colores.length],
      preferencias: (v.preferencias ?? '')
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean),
      notas: v.notas?.trim() || undefined,
    };
    this.data.guardarCliente(cliente);
    this.toast.exito(actual ? 'Cliente actualizado.' : 'Cliente registrado.');
    this.modalForm.set(false);
  }
}
