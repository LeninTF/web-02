import { Component, input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  template: `
    <div class="page-header">
      <div>
        <h1>{{ titulo() }}</h1>
        @if (subtitulo()) {
          <p>{{ subtitulo() }}</p>
        }
      </div>
      <div class="actions"><ng-content /></div>
    </div>
  `,
  styles: [
    `
      .page-header {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-end;
        justify-content: space-between;
        gap: 14px;
        margin-bottom: 22px;
      }
      h1 {
        margin: 0;
        font-family: var(--font-display);
        font-size: clamp(1.4rem, 2.6vw, 1.9rem);
        font-weight: 600;
        letter-spacing: -0.02em;
        color: var(--text);
      }
      p { margin: 4px 0 0; font-size: 14px; color: var(--text-muted); }
      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        align-items: center;
      }
      @media (max-width: 560px) {
        .page-header { align-items: flex-start; gap: 10px; margin-bottom: 18px; }
        .actions { width: 100%; }
      }
    `,
  ],
})
export class PageHeaderComponent {
  readonly titulo = input.required<string>();
  readonly subtitulo = input('');
}
