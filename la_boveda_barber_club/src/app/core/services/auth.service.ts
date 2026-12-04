import { computed, Injectable, signal } from '@angular/core';
import { Rol, Usuario } from '../models';
import { USUARIOS } from '../../data/mock-data';

const SESSION_KEY = 'boveda_session_v1';
const DEMO_PASSWORD = 'Demo123';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly usuario = signal<Usuario | null>(null);
  readonly autenticado = computed(() => this.usuario() !== null);
  readonly rol = computed<Rol | null>(() => this.usuario()?.rol ?? null);
  readonly demoPassword = DEMO_PASSWORD;
  readonly demoUsuarios = USUARIOS;

  constructor() {
    this.restaurarSesion();
  }

  private restaurarSesion(): void {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return;
      const u = JSON.parse(raw) as Usuario;
      const encontrado = USUARIOS.find((x) => x.id === u.id);
      if (encontrado) this.usuario.set(encontrado);
    } catch {
      /* sin sesión */
    }
  }

  login(email: string, password: string): { ok: boolean; error?: string } {
    const user = USUARIOS.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user) return { ok: false, error: 'Usuario demo no encontrado.' };
    if (password !== DEMO_PASSWORD) return { ok: false, error: 'Contraseña incorrecta. Usa Demo123.' };
    this.establecer(user);
    return { ok: true };
  }

  loginDemo(rol: Rol): Usuario {
    const user = USUARIOS.find((u) => u.rol === rol) ?? USUARIOS[0];
    this.establecer(user);
    return user;
  }

  cambiarRol(rol: Rol): void {
    this.loginDemo(rol);
  }

  private establecer(user: Usuario): void {
    this.usuario.set(user);
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    } catch {
      /* sin almacenamiento */
    }
  }

  logout(): void {
    this.usuario.set(null);
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      /* sin almacenamiento */
    }
  }

  rutaInicio(rol: Rol): string {
    switch (rol) {
      case 'cliente':
        return '/cliente/inicio';
      case 'barbero':
        return '/barbero/inicio';
      case 'administrador':
        return '/administrador/inicio';
    }
  }
}
