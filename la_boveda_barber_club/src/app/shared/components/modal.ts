import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-modal',
  template: `
    @if (open()) {
      <div class="overlay" (click)="onBackdrop($event)">
        <div class="modal" [class.wide]="ancho() === 'wide'" role="dialog" aria-modal="true">
          <header class="modal-head">
            <div>
              <h3>{{ titulo() }}</h3>
              @if (subtitulo()) {
                <p>{{ subtitulo() }}</p>
              }
            </div>
            <button type="button" class="icon-btn" (click)="cerrar.emit()" aria-label="Cerrar">
              <span class="material-symbols-rounded">close</span>
            </button>
          </header>
          <div class="modal-body"><ng-content /></div>
          @if (conFooter()) {
            <footer class="modal-foot"><ng-content select="[modalFooter]" /></footer>
          }
        </div>
      </div>
    }
  `,
  styleUrl: './modal.scss',
})
export class ModalComponent {
  readonly open = input(false);
  readonly titulo = input('');
  readonly subtitulo = input('');
  readonly ancho = input<'normal' | 'wide'>('normal');
  readonly conFooter = input(true);
  readonly cerrar = output<void>();

  onBackdrop(e: MouseEvent): void {
    if ((e.target as HTMLElement).classList.contains('overlay')) this.cerrar.emit();
  }
}
