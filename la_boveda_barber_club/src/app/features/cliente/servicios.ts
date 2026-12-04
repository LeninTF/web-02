import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DataService } from '../../core/services/data.service';
import { PageHeaderComponent } from '../../shared/components/page-header';
import { soles } from '../../shared/format';

@Component({
  selector: 'app-cliente-servicios',
  imports: [RouterLink, PageHeaderComponent],
  styleUrl: './servicios.scss',
  template: `
    <app-page-header titulo="Nuestros servicios" subtitulo="Elige la experiencia que mejor se adapte a tu estilo.">
      <a routerLink="/cliente/reservar" class="btn btn-primary">
        <span class="material-symbols-rounded">event_available</span> Reservar cita
      </a>
    </app-page-header>

    <div class="chips mb-24">
      @for (cat of categorias(); track cat) {
        <button type="button" class="chip" [class.active]="categoria() === cat" (click)="categoria.set(cat)">
          {{ cat }}
        </button>
      }
    </div>

    <div class="services">
      @for (s of filtrados(); track s.id) {
        <article class="service">
          <div class="service-banner" [style.background]="'linear-gradient(140deg,' + s.color + '26, transparent)'">
            <span class="material-symbols-rounded" [style.color]="s.color">{{ s.icono }}</span>
            <span class="cat" [style.color]="s.color">{{ s.categoria }}</span>
          </div>
          <div class="service-body">
            <h3>{{ s.nombre }}</h3>
            <p>{{ s.descripcion }}</p>
            <div class="meta">
              <span><span class="material-symbols-rounded">schedule</span>{{ s.duracionMin }} min</span>
              <span><span class="material-symbols-rounded">payments</span>{{ soles(s.precio) }}</span>
            </div>
            <a class="btn btn-primary btn-block" [routerLink]="['/cliente/reservar']" [queryParams]="{ servicio: s.id }">
              Reservar este servicio
            </a>
          </div>
        </article>
      }
    </div>

    <section class="note card mt-24">
      <div class="card-body row wrap">
        <span class="material-symbols-rounded">info</span>
        <p class="muted">
          El precio del Servicio VIP es configurable por el administrador. Los precios mostrados
          corresponden a datos simulados de demostración.
        </p>
      </div>
    </section>
  `,
})
export class ClienteServiciosComponent {
  private readonly data = inject(DataService);
  readonly soles = soles;
  readonly categoria = signal('Todos');

  readonly categorias = computed(() => ['Todos', ...new Set(this.data.serviciosActivos().map((s) => s.categoria))]);
  readonly filtrados = computed(() => {
    const cat = this.categoria();
    return this.data.serviciosActivos().filter((s) => cat === 'Todos' || s.categoria === cat);
  });
}
