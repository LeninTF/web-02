import { Injectable, signal } from '@angular/core';

export type ToastTipo = 'exito' | 'error' | 'info';

export interface Toast {
  id: number;
  mensaje: string;
  tipo: ToastTipo;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly toasts = signal<Toast[]>([]);
  private seq = 0;

  mostrar(mensaje: string, tipo: ToastTipo = 'info'): void {
    const id = ++this.seq;
    this.toasts.update((list) => [...list, { id, mensaje, tipo }]);
    setTimeout(() => this.cerrar(id), 4200);
  }

  exito(mensaje: string): void {
    this.mostrar(mensaje, 'exito');
  }

  error(mensaje: string): void {
    this.mostrar(mensaje, 'error');
  }

  info(mensaje: string): void {
    this.mostrar(mensaje, 'info');
  }

  cerrar(id: number): void {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }
}
