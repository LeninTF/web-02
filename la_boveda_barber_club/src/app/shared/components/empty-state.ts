import { Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  template: `
    <div class="empty">
      <span class="material-symbols-rounded">{{ icono() }}</span>
      <h4>{{ titulo() }}</h4>
      <p>{{ mensaje() }}</p>
      <ng-content />
    </div>
  `,
  styles: [
    `
      .empty {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        gap: 6px;
        padding: 44px 20px;
        color: var(--text-muted);
      }
      .material-symbols-rounded {
        font-size: 44px;
        color: var(--text-muted);
        opacity: 0.7;
      }
      h4 { margin: 6px 0 0; color: var(--text); font-size: 1rem; }
      p { margin: 0 0 8px; font-size: 13px; max-width: 320px; }
    `,
  ],
})
export class EmptyStateComponent {
  readonly icono = input('inbox');
  readonly titulo = input('Sin resultados');
  readonly mensaje = input('No hay información para mostrar con los filtros actuales.');
}
