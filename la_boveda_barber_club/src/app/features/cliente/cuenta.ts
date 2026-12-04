import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { DataService } from '../../core/services/data.service';
import { ThemeService } from '../../core/services/theme.service';
import { ToastService } from '../../core/services/toast.service';
import { PageHeaderComponent } from '../../shared/components/page-header';
import { fechaCorta, iniciales, numero, soles } from '../../shared/format';

@Component({
  selector: 'app-cliente-cuenta',
  imports: [ReactiveFormsModule, PageHeaderComponent],
  styleUrl: './cuenta.scss',
  template: `
    @if (cliente(); as c) {
      <app-page-header titulo="Mi cuenta" subtitulo="Administra tus datos personales y preferencias." />

      <div class="split">
        <div class="stack">
          <section class="card">
            <div class="card-head">
              <div><h3>Datos personales</h3><p>Información usada para tus reservas</p></div>
              <span class="material-symbols-rounded muted">badge</span>
            </div>
            <div class="card-body">
              <form [formGroup]="form" (ngSubmit)="guardar()">
                <div class="form-grid">
                  <div class="field">
                    <label for="nombre">Nombre completo</label>
                    <input id="nombre" formControlName="nombre" />
                    @if (form.controls.nombre.invalid && form.controls.nombre.touched) {
                      <span class="field-error">El nombre es obligatorio.</span>
                    }
                  </div>
                  <div class="field">
                    <label for="telefono">Teléfono</label>
                    <input id="telefono" formControlName="telefono" />
                    @if (form.controls.telefono.invalid && form.controls.telefono.touched) {
                      <span class="field-error">Ingresa un teléfono.</span>
                    }
                  </div>
                </div>
                <div class="field">
                  <label for="email">Correo electrónico</label>
                  <input id="email" type="email" formControlName="email" />
                  @if (form.controls.email.invalid && form.controls.email.touched) {
                    <span class="field-error">Ingresa un correo válido.</span>
                  }
                </div>
                <div class="field">
                  <label for="preferencias">Preferencias de estilo (separadas por coma)</label>
                  <input id="preferencias" formControlName="preferencias" placeholder="Corte a tijera, sin productos con alcohol" />
                </div>
                <div class="field">
                  <label for="notas">Notas para tu barbero</label>
                  <textarea id="notas" formControlName="notas" placeholder="Alguna indicación especial..."></textarea>
                </div>
                <div class="row wrap">
                  <button type="submit" class="btn btn-primary">
                    <span class="material-symbols-rounded">save</span> Guardar cambios
                  </button>
                  <button type="button" class="btn btn-ghost" (click)="restaurar()">Descartar</button>
                </div>
              </form>
            </div>
          </section>

          <section class="card">
            <div class="card-head"><div><h3>Preferencias</h3><p>Tema visual y notificaciones simuladas</p></div></div>
            <div class="card-body">
              <div class="pref-row">
                <div>
                  <strong>Tema de la interfaz</strong>
                  <p class="muted small">Cambia entre Hueso y Oscuro.</p>
                </div>
                <div class="chips">
                  <button type="button" class="chip" [class.active]="theme.tema() === 'hueso'" (click)="theme.set('hueso')">Hueso</button>
                  <button type="button" class="chip" [class.active]="theme.tema() === 'oscuro'" (click)="theme.set('oscuro')">Oscuro</button>
                </div>
              </div>
              <hr class="divider" />
              <div class="pref-row">
                <div>
                  <strong>Recordatorios de cita</strong>
                  <p class="muted small">Notificación simulada 24h antes de tu cita.</p>
                </div>
                <label class="switch">
                  <input type="checkbox" [checked]="recordatorios()" (change)="recordatorios.set($any($event.target).checked)" />
                  <span></span>
                </label>
              </div>
              <div class="pref-row">
                <div>
                  <strong>Promociones y novedades</strong>
                  <p class="muted small">Recibe beneficios de Bóveda Rewards.</p>
                </div>
                <label class="switch">
                  <input type="checkbox" [checked]="promos()" (change)="promos.set($any($event.target).checked)" />
                  <span></span>
                </label>
              </div>
            </div>
          </section>
        </div>

        <aside class="stack">
          <section class="card profile-card">
            <div class="card-body">
              <div class="profile-top">
                <span class="profile-monogram">B</span>
                <span class="member-tag">{{ nivel() }}</span>
              </div>
              <span class="avatar avatar-lg profile-avatar" [style.background]="c.avatarColor">{{ iniciales(c.nombre) }}</span>
              <h3>{{ c.nombre }}</h3>
              <p class="muted small">Miembro de La Bóveda desde {{ fechaCorta(c.fechaRegistro) }}</p>
            </div>
          </section>

          <section class="card">
            <div class="card-body">
              <p class="eyebrow">Tu historia con la casa</p>
              <p class="story-line">
                Has disfrutado de <strong>{{ stats().visitas }} experiencias</strong> y has invertido
                <strong>{{ soles(stats().gasto) }}</strong> en tu cuidado personal.
              </p>
              <p class="story-line">
                Reúnes <strong>{{ numero(puntos()) }} puntos</strong> disponibles en Bóveda Rewards.
              </p>
              <div class="account-email">
                <span>Correo de contacto</span>
                <strong class="email">{{ c.email }}</strong>
              </div>
            </div>
          </section>

          <section class="card">
            <div class="card-body">
              <button type="button" class="btn btn-danger btn-block" (click)="cerrarSesion()">
                <span class="material-symbols-rounded">logout</span> Cerrar sesión
              </button>
            </div>
          </section>
        </aside>
      </div>
    }
  `,
})
export class ClienteCuentaComponent {
  private readonly data = inject(DataService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  readonly theme = inject(ThemeService);

  readonly soles = soles;
  readonly numero = numero;
  readonly fechaCorta = fechaCorta;
  readonly iniciales = iniciales;

  readonly recordatorios = signal(true);
  readonly promos = signal(true);

  readonly clienteId = computed(() => this.auth.usuario()?.clienteId ?? 'c1');
  readonly cliente = computed(() => this.data.clientePorId(this.clienteId()));
  readonly stats = computed(() => this.data.statsCliente(this.clienteId()));
  readonly puntos = computed(() => this.data.puntosCliente(this.clienteId()));
  readonly nivel = computed(() => this.data.nivelCliente(this.clienteId()).nombre);

  readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    telefono: ['', [Validators.required]],
    preferencias: [''],
    notas: [''],
  });

  constructor() {
    this.cargar();
    effect(() => {
      const c = this.cliente();
      if (c) {
        this.form.patchValue(
          {
            nombre: c.nombre,
            email: c.email,
            telefono: c.telefono,
            preferencias: (c.preferencias ?? []).join(', '),
            notas: c.notas ?? '',
          },
          { emitEvent: false },
        );
      }
    });
  }

  private cargar(): void {
    const c = this.cliente();
    if (!c) return;
    this.form.setValue({
      nombre: c.nombre,
      email: c.email,
      telefono: c.telefono,
      preferencias: (c.preferencias ?? []).join(', '),
      notas: c.notas ?? '',
    });
  }

  restaurar(): void {
    this.cargar();
    this.toast.info('Cambios descartados.');
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const c = this.cliente();
    if (!c) return;
    const v = this.form.getRawValue();
    this.data.guardarCliente({
      ...c,
      nombre: v.nombre,
      email: v.email,
      telefono: v.telefono,
      preferencias: v.preferencias ? v.preferencias.split(',').map((p) => p.trim()).filter(Boolean) : [],
      notas: v.notas || undefined,
    });
    this.toast.exito('Tus datos se actualizaron correctamente.');
  }

  cerrarSesion(): void {
    if (!confirm('¿Cerrar sesión del modo demo?')) return;
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}
