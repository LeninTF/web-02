import { Injectable, signal } from '@angular/core';

export type Tema = 'hueso' | 'oscuro';

const TEMA_KEY = 'boveda_tema';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly tema = signal<Tema>('hueso');
  readonly esOscuro = () => this.tema() === 'oscuro';

  constructor() {
    let inicial: Tema = 'hueso';
    try {
      const guardado = localStorage.getItem(TEMA_KEY) as Tema | null;
      if (guardado === 'oscuro' || guardado === 'hueso') inicial = guardado;
      else if (window.matchMedia('(prefers-color-scheme: dark)').matches) inicial = 'oscuro';
    } catch {
      /* sin almacenamiento */
    }
    this.aplicar(inicial);
  }

  toggle(): void {
    this.aplicar(this.tema() === 'hueso' ? 'oscuro' : 'hueso');
  }

  set(tema: Tema): void {
    this.aplicar(tema);
  }

  private aplicar(tema: Tema): void {
    this.tema.set(tema);
    const root = document.documentElement;
    root.setAttribute('data-theme', tema);
    root.classList.toggle('theme-dark', tema === 'oscuro');
    root.classList.toggle('theme-hueso', tema === 'hueso');
    try {
      localStorage.setItem(TEMA_KEY, tema);
    } catch {
      /* sin almacenamiento */
    }
  }
}
