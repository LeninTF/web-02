import { Component, input } from '@angular/core';

@Component({
  selector: 'app-badge',
  template: `<span class="badge" [class]="'tone-' + tone()">
    <span class="dot"></span>{{ texto() || estado() }}
  </span>`,
  styles: [
    `
      .badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 600;
        line-height: 1.4;
        white-space: nowrap;
        color: var(--tone);
        background: color-mix(in srgb, var(--tone) 13%, transparent);
      }
      .dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: var(--tone);
      }
      .tone-ok { --tone: var(--success); }
      .tone-warn { --tone: var(--warning); }
      .tone-info { --tone: var(--info); }
      .tone-violet { --tone: var(--violet); }
      .tone-danger { --tone: var(--danger); }
      .tone-muted { --tone: var(--text-muted); }
    `,
  ],
})
export class BadgeComponent {
  readonly estado = input.required<string>();
  readonly texto = input('');

  tone(): string {
    const e = this.estado().toLowerCase();
    switch (e) {
      case 'completada':
      case 'pagada':
      case 'liquidada':
      case 'activo':
      case 'activa':
      case 'enviada':
      case 'exito':
        return 'ok';
      case 'pendiente':
      case 'programada':
      case 'borrador':
        return 'warn';
      case 'confirmada':
      case 'en_atencion':
      case 'frecuente':
      case 'reserva':
        return 'info';
      case 'en atención':
        return 'violet';
      case 'cancelada':
      case 'inactivo':
      case 'alerta':
      case 'error':
      case 'walkin':
        return 'danger';
      case 'vip':
      case 'alto valor':
        return 'violet';
      case 'nuevo':
        return 'warn';
      default:
        return 'muted';
    }
  }
}
