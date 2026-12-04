import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Rol } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme.service';

interface DemoRol {
  rol: Rol;
  titulo: string;
  email: string;
  icono: string;
  descripcion: string;
}

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  styleUrl: './login.scss',
  template: `
    <div class="login-page">
      <section class="brand">
        <button class="theme-toggle" type="button" (click)="theme.toggle()" aria-label="Cambiar tema">
          <span class="material-symbols-rounded">{{ theme.esOscuro() ? 'light_mode' : 'dark_mode' }}</span>
        </button>
        <div class="brand-content">
          <div class="monogram">B</div>
          <p class="eyebrow">Barber Club · Ica, Perú</p>
          <h1>La Bóveda</h1>
          <p class="tagline">
            Un club privado donde cada visita se convierte en una experiencia. Reservas,
            cuidado personal y membresías en un mismo lugar.
          </p>
          <div class="feature-list">
            <span><span class="material-symbols-rounded">event_available</span> Reservas con atención personal</span>
            <span><span class="material-symbols-rounded">content_cut</span> Rituales de barbería</span>
            <span><span class="material-symbols-rounded">workspace_premium</span> Membresías y recompensas</span>
            <span><span class="material-symbols-rounded">diamond</span> Una comunidad exclusiva</span>
          </div>
        </div>
        <p class="brand-foot">Prototipo frontend · Datos simulados · Angular</p>
      </section>

      <section class="panel">
        <div class="login-card">
          <p class="eyebrow">Acceso de demostración</p>
          <h2>Bienvenido de vuelta</h2>
          <p class="muted intro">Elige un perfil o inicia sesión con una cuenta demo.</p>

          <div class="roles">
            @for (r of roles; track r.rol) {
              <button
                type="button"
                class="role"
                [class.active]="rolSeleccionado() === r.rol"
                (click)="seleccionar(r)"
              >
                <span class="material-symbols-rounded">{{ r.icono }}</span>
                <span class="role-text">
                  <strong>{{ r.titulo }}</strong>
                  <small>{{ r.email }}</small>
                </span>
              </button>
            }
          </div>

          <form [formGroup]="form" (ngSubmit)="ingresar()">
            <div class="field">
              <label for="email">Correo demo</label>
              <input id="email" type="email" formControlName="email" autocomplete="username" />
              @if (form.controls.email.touched && form.controls.email.invalid) {
                <span class="field-error">Ingresa un correo válido.</span>
              }
            </div>
            <div class="field">
              <label for="password">Contraseña</label>
              <div class="pass">
                <input
                  id="password"
                  [type]="verPassword() ? 'text' : 'password'"
                  formControlName="password"
                  autocomplete="current-password"
                />
                <button type="button" class="icon-btn" (click)="verPassword.set(!verPassword())" aria-label="Mostrar contraseña">
                  <span class="material-symbols-rounded">{{ verPassword() ? 'visibility_off' : 'visibility' }}</span>
                </button>
              </div>
              <span class="hint">Contraseña demo común: <strong>{{ auth.demoPassword }}</strong></span>
            </div>

            @if (error()) {
              <div class="error-box">
                <span class="material-symbols-rounded">error</span>{{ error() }}
              </div>
            }

            <button type="submit" class="btn btn-primary btn-lg btn-block" [disabled]="cargando()">
              @if (cargando()) {
                <span class="spinner"></span> Ingresando...
              } @else {
                <span class="material-symbols-rounded">login</span> Ingresar al sistema
              }
            </button>
          </form>

          <p class="disclaimer">
            La autenticación es simulada en el frontend. No representa seguridad de producción.
          </p>
        </div>
      </section>
    </div>
  `,
})
export class LoginComponent {
  readonly auth = inject(AuthService);
  readonly theme = inject(ThemeService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  readonly roles: DemoRol[] = [
    {
      rol: 'cliente',
      titulo: 'Cliente',
      email: 'cliente@laboveda.demo',
      icono: 'person',
      descripcion: 'Reservas, historial y recompensas',
    },
    {
      rol: 'barbero',
      titulo: 'Barbero',
      email: 'barbero@laboveda.demo',
      icono: 'content_cut',
      descripcion: 'Agenda, atenciones y comisiones',
    },
    {
      rol: 'administrador',
      titulo: 'Administrador',
      email: 'admin@laboveda.demo',
      icono: 'admin_panel_settings',
      descripcion: 'Gestión integral y reportes',
    },
  ];

  readonly rolSeleccionado = signal<Rol>('cliente');
  readonly verPassword = signal(false);
  readonly cargando = signal(false);
  readonly error = signal('');

  readonly form = this.fb.nonNullable.group({
    email: ['cliente@laboveda.demo', [Validators.required, Validators.email]],
    password: ['Demo123', [Validators.required]],
  });

  seleccionar(r: DemoRol): void {
    this.rolSeleccionado.set(r.rol);
    this.form.patchValue({ email: r.email, password: this.auth.demoPassword });
    this.error.set('');
  }

  ingresar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.error.set('');
    this.cargando.set(true);
    const { email, password } = this.form.getRawValue();
    setTimeout(() => {
      const res = this.auth.login(email, password);
      this.cargando.set(false);
      if (!res.ok) {
        this.error.set(res.error ?? 'No se pudo iniciar sesión.');
        return;
      }
      this.router.navigateByUrl(this.auth.rutaInicio(this.auth.usuario()!.rol));
    }, 450);
  }
}
