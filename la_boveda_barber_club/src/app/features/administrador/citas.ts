import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { DataService } from '../../core/services/data.service';
import { ToastService } from '../../core/services/toast.service';
import { Cita, EstadoCita } from '../../core/models';
import { isoDate } from '../../data/mock-data';
import { BadgeComponent } from '../../shared/components/badge';
import { EmptyStateComponent } from '../../shared/components/empty-state';
import { ModalComponent } from '../../shared/components/modal';
import { PageHeaderComponent } from '../../shared/components/page-header';
import { fechaCorta, soles } from '../../shared/format';

@Component({
  selector: 'app-admin-citas',
  imports: [ReactiveFormsModule, PageHeaderComponent, ModalComponent, BadgeComponent, EmptyStateComponent],
  styleUrl: './citas.scss',
  template: `
    <app-page-header titulo="Gestión de citas" subtitulo="Reservas, walk-ins, reprogramaciones y control de agenda.">
      <button type="button" class="btn btn-primary" (click)="abrirNueva()">
        <span class="material-symbols-rounded">add</span> Nueva cita
      </button>
    </app-page-header>

    <section class="card mb-16">
      <div class="card-body">
        <div class="filters">
          <div class="field"><label>Fecha</label><input type="date" [value]="filtroFecha()" (change)="filtroFecha.set($any($event.target).value)" /></div>
          <div class="field"><label>Barbero</label>
            <select [value]="filtroBarbero()" (change)="filtroBarbero.set($any($event.target).value)">
              <option value="todos">Todos</option>
              @for (b of data.barberos(); track b.id) { <option [value]="b.id">{{ b.nombre }}</option> }
            </select>
          </div>
          <div class="field"><label>Estado</label>
            <select [value]="filtroEstado()" (change)="filtroEstado.set($any($event.target).value)">
              <option value="todas">Todas</option>
              <option value="pendiente">Pendiente</option>
              <option value="confirmada">Confirmada</option>
              <option value="en_atencion">En atención</option>
              <option value="completada">Completada</option>
              <option value="cancelada">Cancelada</option>
            </select>
          </div>
          <div class="field grow"><label>Buscar</label><input type="search" placeholder="Cliente, barbero o servicio…" [value]="busqueda()" (input)="busqueda.set($any($event.target).value)" /></div>
          <div class="field"><label>Vista</label>
            <div class="segmented">
              <button type="button" [class.active]="vista() === 'lista'" (click)="vista.set('lista')">Lista</button>
              <button type="button" [class.active]="vista() === 'calendario'" (click)="vista.set('calendario')">Calendario</button>
            </div>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" (click)="limpiar()">Limpiar</button>
        </div>
      </div>
    </section>

    @if (vista() === 'calendario') {
      <section class="card">
        <div class="card-head">
          <div><h3>{{ mesLabel() }}</h3><p>Densidad de citas por día</p></div>
          <div class="row">
            <button type="button" class="icon-btn" (click)="moverMes(-1)" aria-label="Mes anterior"><span class="material-symbols-rounded">chevron_left</span></button>
            <button type="button" class="icon-btn" (click)="moverMes(1)" aria-label="Mes siguiente"><span class="material-symbols-rounded">chevron_right</span></button>
          </div>
        </div>
        <div class="card-body">
          <div class="cal-grid head">
            @for (d of diasSemana; track d) { <span>{{ d }}</span> }
          </div>
          <div class="cal-grid">
            @for (c of celdas(); track $index) {
              @if (c) {
                <button type="button" class="cal-cell" [class.today]="c.hoy" [class.has]="c.count > 0" (click)="irADia(c.iso)">
                  <span class="cal-num">{{ c.dia }}</span>
                  @if (c.count) { <span class="cal-count">{{ c.count }} cita(s)</span> }
                </button>
              } @else {
                <span class="cal-cell empty"></span>
              }
            }
          </div>
        </div>
      </section>
    } @else {
      <div class="summary-row mb-16">
        <span class="chip">Total: {{ filtradas().length }}</span>
        <span class="chip">Pendientes: {{ contar('pendiente') }}</span>
        <span class="chip">Confirmadas: {{ contar('confirmada') }}</span>
        <span class="chip">Completadas: {{ contar('completada') }}</span>
        <span class="chip">Canceladas: {{ contar('cancelada') }}</span>
      </div>
      <section class="card">
        <div class="table-wrap">
          <table class="data">
            <thead>
              <tr><th>Fecha / Hora</th><th>Cliente</th><th class="hide-sm">Barbero</th><th class="hide-sm">Servicio</th><th class="hide-md">Canal</th><th>Precio</th><th>Estado</th><th class="text-right">Acciones</th></tr>
            </thead>
            <tbody>
              @for (c of filtradas(); track c.id) {
                <tr>
                  <td>
                    <div class="cell-stack"><strong>{{ fechaCorta(c.fecha) }}</strong><small class="muted">{{ c.hora }} · {{ c.duracionMin }} min</small></div>
                  </td>
                  <td class="cell-strong">{{ clienteNombre(c) }}</td>
                  <td class="hide-sm">{{ barberoNombre(c) }}</td>
                  <td class="hide-sm">{{ servicioNombre(c) }}</td>
                  <td class="hide-md"><app-badge [estado]="c.canal" [texto]="c.canal === 'walkin' ? 'Walk-in' : 'Reserva'" /></td>
                  <td class="price">{{ soles(c.precio) }}</td>
                  <td><app-badge [estado]="c.estado" /></td>
                  <td>
                    <div class="row-actions">
                      @if (c.estado === 'pendiente') {
                        <button type="button" class="icon-btn" title="Confirmar" (click)="cambiarEstado(c, 'confirmada')"><span class="material-symbols-rounded">check_circle</span></button>
                      }
                      @if (c.estado !== 'cancelada' && c.estado !== 'completada') {
                        <button type="button" class="icon-btn" title="Cancelar" (click)="cambiarEstado(c, 'cancelada')"><span class="material-symbols-rounded">cancel</span></button>
                      }
                      <button type="button" class="icon-btn" title="Editar" (click)="abrirEditar(c)"><span class="material-symbols-rounded">edit</span></button>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="8">
                  <app-empty-state icono="event_busy" titulo="Sin citas" mensaje="No hay citas que coincidan con los filtros seleccionados." />
                </td></tr>
              }
            </tbody>
          </table>
        </div>
      </section>
    }

    <app-modal [open]="modalAbierto()" [titulo]="editando() ? 'Editar cita' : 'Nueva cita'" subtitulo="Los cambios se reflejan en la agenda del barbero y el cliente." (cerrar)="cerrarModal()">
      <form [formGroup]="form" class="form-grid" (ngSubmit)="guardar()">
        <div class="field full">
          <label>Cliente</label>
          <select formControlName="clienteId">
            <option value="">Selecciona un cliente</option>
            @for (c of data.clientes(); track c.id) { <option [value]="c.id">{{ c.nombre }}</option> }
          </select>
        </div>
        <div class="field">
          <label>Barbero</label>
          <select formControlName="barberoId">
            @for (b of data.barberos(); track b.id) { <option [value]="b.id" [disabled]="!b.activo">{{ b.nombre }}</option> }
          </select>
        </div>
        <div class="field">
          <label>Servicio</label>
          <select formControlName="servicioId">
            @for (s of data.servicios(); track s.id) { <option [value]="s.id">{{ s.nombre }} · {{ soles(s.precio) }}</option> }
          </select>
        </div>
        <div class="field"><label>Fecha</label><input type="date" formControlName="fecha" /></div>
        <div class="field"><label>Hora</label><input type="time" formControlName="hora" /></div>
        <div class="field">
          <label>Canal</label>
          <select formControlName="canal">
            <option value="reserva">Reserva</option>
            <option value="walkin">Walk-in</option>
          </select>
        </div>
        <div class="field">
          <label>Estado</label>
          <select formControlName="estado">
            <option value="pendiente">Pendiente</option>
            <option value="confirmada">Confirmada</option>
            <option value="cancelada">Cancelada</option>
          </select>
        </div>
        <div class="field full"><label>Notas (opcional)</label><textarea formControlName="notas" rows="2" placeholder="Indicaciones especiales…"></textarea></div>
        @if (resumenForm()) {
          <div class="form-note full"><span class="material-symbols-rounded">info</span>{{ resumenForm() }}</div>
        }
      </form>
      <div modalFooter class="row end gap-8">
        <button type="button" class="btn btn-ghost" (click)="cerrarModal()">Cancelar</button>
        <button type="button" class="btn btn-primary" (click)="guardar()">{{ editando() ? 'Guardar cambios' : 'Crear cita' }}</button>
      </div>
    </app-modal>
  `,
})
export class AdminCitasComponent {
  readonly data = inject(DataService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly soles = soles;
  readonly fechaCorta = fechaCorta;
  readonly diasSemana = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

  readonly filtroFecha = signal('');
  readonly filtroBarbero = signal('todos');
  readonly filtroEstado = signal('todas');
  readonly busqueda = signal('');
  readonly vista = signal<'lista' | 'calendario'>('lista');

  readonly mes = signal<Date>(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  readonly modalAbierto = signal(false);
  readonly editando = signal<Cita | null>(null);

  readonly form = this.fb.group({
    clienteId: [''],
    barberoId: [''],
    servicioId: [''],
    fecha: [''],
    hora: ['10:00'],
    estado: ['confirmada'],
    canal: ['reserva'],
    notas: [''],
  });

  resumenForm(): string {
    const servicio = this.data.servicioPorId(this.form.get('servicioId')?.value ?? '');
    if (!servicio) return '';
    return `${servicio.nombre} · ${servicio.duracionMin} min · ${soles(servicio.precio)}`;
  }

  readonly filtradas = computed(() => {
    const f = this.filtroFecha();
    const b = this.filtroBarbero();
    const e = this.filtroEstado();
    const q = this.busqueda().trim().toLowerCase();
    return this.data
      .citas()
      .filter((c) => (!f || c.fecha === f) && (b === 'todos' || c.barberoId === b) && (e === 'todas' || c.estado === e))
      .filter((c) => {
        if (!q) return true;
        return [this.clienteNombre(c), this.barberoNombre(c), this.servicioNombre(c)]
          .join(' ')
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b2) => `${a.fecha}${a.hora}`.localeCompare(`${b2.fecha}${b2.hora}`));
  });

  readonly mesLabel = computed(() =>
    this.mes().toLocaleDateString('es-PE', { month: 'long', year: 'numeric' }),
  );

  readonly celdas = computed(() => {
    const first = this.mes();
    const year = first.getFullYear();
    const month = first.getMonth();
    const inicio = new Date(year, month, 1);
    const dias = new Date(year, month + 1, 0).getDate();
    const lead = inicio.getDay();
    const hoy = this.data.hoy();
    const citas = this.data.citas();
    const out: ({ iso: string; dia: number; hoy: boolean; count: number } | null)[] = [];
    for (let i = 0; i < lead; i++) out.push(null);
    for (let d = 1; d <= dias; d++) {
      const iso = isoDate(new Date(year, month, d));
      const count = citas.filter((c) => c.fecha === iso && c.estado !== 'cancelada').length;
      out.push({ iso, dia: d, hoy: iso === hoy, count });
    }
    return out;
  });

  contar(estado: EstadoCita): number {
    return this.filtradas().filter((c) => c.estado === estado).length;
  }
  clienteNombre(c: Cita): string {
    return this.data.clientePorId(c.clienteId)?.nombre ?? c.clienteWalkInNombre ?? 'Cliente';
  }
  barberoNombre(c: Cita): string {
    return this.data.barberoPorId(c.barberoId)?.nombre ?? 'Barbero';
  }
  servicioNombre(c: Cita): string {
    return this.data.servicioPorId(c.servicioId)?.nombre ?? 'Servicio';
  }

  limpiar(): void {
    this.filtroFecha.set('');
    this.filtroBarbero.set('todos');
    this.filtroEstado.set('todas');
    this.busqueda.set('');
  }

  moverMes(delta: number): void {
    const m = this.mes();
    this.mes.set(new Date(m.getFullYear(), m.getMonth() + delta, 1));
  }

  irADia(iso: string): void {
    this.filtroFecha.set(iso);
    this.vista.set('lista');
  }

  abrirNueva(): void {
    this.editando.set(null);
    const fecha = this.filtroFecha() || this.data.hoy();
    this.form.reset({
      clienteId: '',
      barberoId: this.data.barberos().find((b) => b.activo)?.id ?? '',
      servicioId: this.data.servicios().find((s) => s.activo)?.id ?? '',
      fecha,
      hora: '10:00',
      estado: 'confirmada',
      canal: 'reserva',
      notas: '',
    });
    this.modalAbierto.set(true);
  }

  abrirEditar(c: Cita): void {
    this.editando.set(c);
    this.form.reset({
      clienteId: c.clienteId,
      barberoId: c.barberoId,
      servicioId: c.servicioId,
      fecha: c.fecha,
      hora: c.hora,
      estado: c.estado === 'en_atencion' || c.estado === 'completada' ? 'confirmada' : c.estado,
      canal: c.canal,
      notas: c.notas ?? '',
    });
    this.modalAbierto.set(true);
  }

  cerrarModal(): void {
    this.modalAbierto.set(false);
    this.editando.set(null);
  }

  cambiarEstado(c: Cita, estado: EstadoCita): void {
    this.data.editarCita(c.id, { estado });
    this.toast.exito(`Cita de ${this.clienteNombre(c)} ${estado === 'cancelada' ? 'cancelada' : 'confirmada'}.`);
  }

  guardar(): void {
    const v = this.form.getRawValue();
    if (!v.clienteId || !v.barberoId || !v.servicioId || !v.fecha || !v.hora) {
      this.toast.error('Completa todos los campos obligatorios.');
      return;
    }
    const servicio = this.data.servicioPorId(v.servicioId);
    if (!servicio) return;
    const editando = this.editando();
    if (this.data.conflictoHorario(v.barberoId!, v.fecha!, v.hora!, servicio.duracionMin, editando?.id)) {
      this.toast.error('El barbero ya tiene una cita en ese horario. Elige otra hora.');
      return;
    }
    if (editando) {
      this.data.editarCita(editando.id, {
        clienteId: v.clienteId,
        barberoId: v.barberoId,
        servicioId: v.servicioId,
        fecha: v.fecha,
        hora: v.hora,
        estado: v.estado as EstadoCita,
        canal: v.canal as 'reserva' | 'walkin',
        notas: v.notas ?? '',
        duracionMin: servicio.duracionMin,
        precio: servicio.precio,
      });
      this.toast.exito('Cita actualizada correctamente.');
    } else {
      this.data.crearCitaManual({
        clienteId: v.clienteId,
        barberoId: v.barberoId,
        servicioId: v.servicioId,
        fecha: v.fecha,
        hora: v.hora,
        notas: v.notas ?? undefined,
      });
      this.toast.exito('Cita creada correctamente.');
    }
    this.cerrarModal();
  }
}
