import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastService } from './core/services/toast.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `
    <router-outlet />
    <div class="toast-host">
      @for (t of toast.toasts(); track t.id) {
        <div class="toast" [class]="t.tipo" (click)="toast.cerrar(t.id)" role="status">
          <span class="material-symbols-rounded">{{ iconoTipo(t.tipo) }}</span>
          <span>{{ t.mensaje }}</span>
        </div>
      }
    </div>
  `,
})
export class App {
  readonly toast = inject(ToastService);

  iconoTipo(tipo: string): string {
    if (tipo === 'exito') return 'check_circle';
    if (tipo === 'error') return 'error';
    return 'info';
  }
}
