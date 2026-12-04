import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { DataService } from '../../core/services/data.service';
import { ThemeService } from '../../core/services/theme.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfigNegocio, NivelRewards } from '../../core/models';
import { PageHeaderComponent } from '../../shared/components/page-header';
import { numero } from '../../shared/format';

@Component({
  selector: 'app-admin-configuracion',
  imports: [ReactiveFormsModule, PageHeaderComponent],
  styleUrl: './configuracion.scss',
  template: `
    <app-page-header titulo="Configuración" subtitulo="Parámetros del negocio, operación, recompensas y apariencia.">
      <button type="button" class="btn btn-outline" (click)="restablecer()"><span class="material-symbols-rounded">restart_alt</span> Restablecer demo</button>
    </app-page-header>

    <div class="config-grid">
      <section class="card">
        <div class="card-head"><div><h3>Información del negocio</h3><p>Datos públicos de contacto</p></div></div>
        <div class="card-body">
          <form [formGroup]="formInfo" class="form-grid">
            <div class="field full"><label>Nombre</label><input type="text" formControlName="nombre" /></div>
            <div class="field full"><label>Dirección</label><input type="text" formControlName="direccion" /></div>
            <div class="field"><label>Teléfono</label><input type="tel" formControlName="telefono" /></div>
            <div class="field"><label>Email</label><input type="email" formControlName="email" /></div>
            <div class="field"><label>Instagram</label><input type="text" formControlName="instagram" /></div>
            <div class="field"><label>Facebook</label><input type="text" formControlName="facebook" /></div>
          </form>
          <div class="row end mt-8"><button type="button" class="btn btn-primary btn-sm" (click)="guardarInfo()">Guardar información</button></div>
        </div>
      </section>

      <section class="card">
        <div class="card-head"><div><h3>Operación y comisiones</h3><p>Parámetros financieros</p></div></div>
        <div class="card-body">
          <form [formGroup]="formOperacion" class="form-grid">
            <div class="field"><label>Comisión por defecto (%)</label><input type="number" min="0" max="100" formControlName="comisionDefault" /></div>
            <div class="field"><label>Comisión máxima (%)</label><input type="number" min="0" max="100" formControlName="comisionMaxima" /></div>
            <div class="field full"><label>Precio Servicio VIP (S/)</label><input type="number" min="0" formControlName="vipPrecio" /></div>
          </form>
          <div class="row end mt-8"><button type="button" class="btn btn-primary btn-sm" (click)="guardarOperacion()">Guardar operación</button></div>
        </div>
      </section>

      <section class="card full-span">
        <div class="card-head"><div><h3>Horario de atención</h3><p>Días y rangos disponibles para reservas</p></div></div>
        <div class="card-body">
          <div class="schedule">
            @for (h of horarios(); track h.dia; let i = $index) {
              <div class="schedule-row" [class.off]="!h.activo">
                <label class="check-inline"><input type="checkbox" [checked]="h.activo" (change)="setHorario(i, 'activo', $any($event.target).checked)" /> {{ h.dia }}</label>
                <input type="time" [value]="h.apertura" [disabled]="!h.activo" (change)="setHorario(i, 'apertura', $any($event.target).value)" />
                <span class="muted">a</span>
                <input type="time" [value]="h.cierre" [disabled]="!h.activo" (change)="setHorario(i, 'cierre', $any($event.target).value)" />
                <span class="day-state">{{ h.activo ? 'Abierto' : 'Cerrado' }}</span>
              </div>
            }
          </div>
          <div class="row end mt-8"><button type="button" class="btn btn-primary btn-sm" (click)="guardarHorario()">Guardar horario</button></div>
        </div>
      </section>

      <section class="card">
        <div class="card-head"><div><h3>Programa de recompensas</h3><p>Puntos y niveles</p></div></div>
        <div class="card-body">
          <form [formGroup]="formRewards" class="form-grid">
            <div class="field"><label>Puntos por S/ 1</label><input type="number" min="0" step="0.1" formControlName="puntosPorSol" /></div>
            <div class="field"><label>Consumo doble desde (S/)</label><input type="number" min="0" formControlName="consumoDobleDesde" /></div>
          </form>
          <p class="eyebrow mt-12">Niveles</p>
          @for (n of niveles(); track n.nombre; let i = $index) {
            <div class="level-row">
              <span class="level-name">{{ n.nombre }}</span>
              <input type="number" [value]="n.minPuntos" (change)="setMinPuntos(i, +$any($event.target).value)" />
              <small class="muted">pts mín.</small>
            </div>
          }
          <div class="row end mt-8"><button type="button" class="btn btn-primary btn-sm" (click)="guardarRewards()">Guardar recompensas</button></div>
        </div>
      </section>

      <section class="card">
        <div class="card-head"><div><h3>Segmentación de clientes</h3><p>Reglas automáticas</p></div></div>
        <div class="card-body">
          <form [formGroup]="formSegmentos" class="form-grid">
            <div class="field"><label>Máx. visitas "Nuevo"</label><input type="number" min="0" formControlName="nuevoMaxVisitas" /></div>
            <div class="field"><label>Mín. visitas "Frecuente"</label><input type="number" min="0" formControlName="frecuenteMinVisitas" /></div>
            <div class="field"><label>Gasto mínimo VIP (S/)</label><input type="number" min="0" formControlName="vipMinGasto" /></div>
            <div class="field"><label>Días para "Inactivo"</label><input type="number" min="1" formControlName="inactivoDias" /></div>
          </form>
          <div class="row end mt-8"><button type="button" class="btn btn-primary btn-sm" (click)="guardarSegmentos()">Guardar segmentos</button></div>
        </div>
      </section>

      <section class="card">
        <div class="card-head"><div><h3>Apariencia</h3><p>Tema de la plataforma</p></div></div>
        <div class="card-body">
          <p class="muted small">Selecciona el tema visual</p>
          <div class="theme-cards mt-8">
            <button type="button" class="theme-card" [class.active]="theme.tema() === 'hueso'" (click)="theme.set('hueso')">
              <span class="swatch hueso"></span><strong>Hueso</strong><small>Claro y cálido</small>
            </button>
            <button type="button" class="theme-card" [class.active]="theme.tema() === 'oscuro'" (click)="theme.set('oscuro')">
              <span class="swatch oscuro"></span><strong>Oscuro</strong><small>Elegante y sobrio</small>
            </button>
          </div>
        </div>
      </section>

      <section class="card danger-card">
        <div class="card-head"><div><h3>Datos de demostración</h3><p>Restablece la información simulada</p></div></div>
        <div class="card-body">
          <div class="data-counts">
            <div><strong>{{ numero(data.clientes().length) }}</strong><small>Clientes</small></div>
            <div><strong>{{ numero(data.ventas().length) }}</strong><small>Ventas</small></div>
            <div><strong>{{ numero(data.citas().length) }}</strong><small>Citas</small></div>
            <div><strong>{{ numero(data.productos().length) }}</strong><small>Productos</small></div>
          </div>
          <p class="hint mt-8">Restablecer borra los cambios locales y regenera los datos de ejemplo. Esta acción es simulada y no afecta a ningún servidor.</p>
          <button type="button" class="btn btn-outline danger full mt-8" (click)="restablecer()"><span class="material-symbols-rounded">restart_alt</span> Restablecer datos demo</button>
        </div>
      </section>
    </div>
  `,
})
export class AdminConfiguracionComponent {
  readonly data = inject(DataService);
  readonly theme = inject(ThemeService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly numero = numero;

  readonly formInfo = this.fb.group({
    nombre: [''],
    direccion: [''],
    telefono: [''],
    email: [''],
    instagram: [''],
    facebook: [''],
  });
  readonly formOperacion = this.fb.group({
    comisionDefault: [50],
    comisionMaxima: [60],
    vipPrecio: [85],
  });
  readonly formRewards = this.fb.group({
    puntosPorSol: [1],
    consumoDobleDesde: [50],
  });
  readonly formSegmentos = this.fb.group({
    nuevoMaxVisitas: [1],
    frecuenteMinVisitas: [4],
    vipMinGasto: [300],
    inactivoDias: [45],
  });

  readonly horarios = signal<ConfigNegocio['horario']>([]);
  readonly niveles = signal<NivelRewards[]>([]);

  constructor() {
    this.cargarFormularios();
  }

  private cargarFormularios(): void {
    const c = this.data.config();
    this.formInfo.reset({
      nombre: c.nombre,
      direccion: c.direccion,
      telefono: c.telefono,
      email: c.email,
      instagram: c.redes.instagram,
      facebook: c.redes.facebook,
    });
    this.formOperacion.reset({
      comisionDefault: c.comisionDefault,
      comisionMaxima: c.comisionMaxima,
      vipPrecio: c.vipPrecio,
    });
    this.formRewards.reset({ puntosPorSol: c.rewards.puntosPorSol, consumoDobleDesde: c.rewards.consumoDobleDesde });
    this.formSegmentos.reset({ ...c.segmentos });
    this.horarios.set(c.horario.map((h) => ({ ...h })));
    this.niveles.set(c.rewards.niveles.map((n) => ({ ...n, beneficios: [...n.beneficios] })));
  }

  setHorario(index: number, campo: 'activo' | 'apertura' | 'cierre', valor: boolean | string): void {
    this.horarios.update((list) =>
      list.map((h, i) => {
        if (i !== index) return h;
        return campo === 'activo' ? { ...h, activo: valor as boolean } : { ...h, [campo]: valor as string };
      }),
    );
  }

  setMinPuntos(index: number, valor: number): void {
    this.niveles.update((list) => list.map((n, i) => (i === index ? { ...n, minPuntos: Math.max(0, valor || 0) } : n)));
  }

  guardarInfo(): void {
    const v = this.formInfo.getRawValue();
    if (!v.nombre?.trim()) {
      this.toast.error('El nombre del negocio es obligatorio.');
      return;
    }
    this.data.actualizarConfig({
      nombre: v.nombre.trim(),
      direccion: v.direccion?.trim() ?? '',
      telefono: v.telefono?.trim() ?? '',
      email: v.email?.trim() ?? '',
      redes: { instagram: v.instagram?.trim() ?? '', facebook: v.facebook?.trim() ?? '' },
    });
    this.toast.exito('Información actualizada.');
  }

  guardarOperacion(): void {
    const v = this.formOperacion.getRawValue();
    const def = Number(v.comisionDefault) || 0;
    const max = Number(v.comisionMaxima) || 0;
    if (def > max) {
      this.toast.error('La comisión por defecto no puede superar la máxima.');
      return;
    }
    this.data.actualizarConfig({ comisionDefault: def, comisionMaxima: max, vipPrecio: Number(v.vipPrecio) || 0 });
    this.toast.exito('Parámetros de operación guardados.');
  }

  guardarHorario(): void {
    this.data.actualizarConfig({ horario: this.horarios() });
    this.toast.exito('Horario actualizado.');
  }

  guardarRewards(): void {
    const v = this.formRewards.getRawValue();
    const niveles = [...this.niveles()].sort((a, b) => a.minPuntos - b.minPuntos);
    this.data.actualizarConfig({
      rewards: {
        puntosPorSol: Number(v.puntosPorSol) || 0,
        consumoDobleDesde: Number(v.consumoDobleDesde) || 0,
        niveles,
      },
    });
    this.niveles.set(niveles);
    this.toast.exito('Programa de recompensas actualizado.');
  }

  guardarSegmentos(): void {
    const v = this.formSegmentos.getRawValue();
    this.data.actualizarConfig({
      segmentos: {
        nuevoMaxVisitas: Number(v.nuevoMaxVisitas) || 0,
        frecuenteMinVisitas: Number(v.frecuenteMinVisitas) || 0,
        vipMinGasto: Number(v.vipMinGasto) || 0,
        inactivoDias: Number(v.inactivoDias) || 1,
      },
    });
    this.toast.exito('Reglas de segmentación actualizadas.');
  }

  restablecer(): void {
    this.data.resetDemo();
    this.cargarFormularios();
    this.toast.exito('Datos de demostración restablecidos.');
  }
}
