import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../core/services/data.service';
import { isoDate } from '../../data/mock-data';
import { PageHeaderComponent } from '../../shared/components/page-header';
import { StatCardComponent } from '../../shared/components/stat-card';
import { numero, soles } from '../../shared/format';

interface Mensaje {
  autor: 'asistente' | 'usuario';
  texto: string;
  hora: string;
}

@Component({
  selector: 'app-admin-asistente',
  imports: [FormsModule, PageHeaderComponent, StatCardComponent],
  styleUrl: './asistente.scss',
  template: `
    <app-page-header titulo="Asistente La Bóveda" subtitulo="Analiza tu negocio y obtén recomendaciones. Respuestas simuladas con tus datos.">
      <span class="chip"><span class="material-symbols-rounded" style="font-size:15px">auto_awesome</span> IA simulada</span>
    </app-page-header>

    <div class="grid grid-4 mb-16">
      <app-stat-card icon="payments" [value]="soles(data.ingresosMes())" sub="Mes en curso" label="Ingresos" accent="green" />
      <app-stat-card icon="group" [value]="data.clientes().length + ''" sub="Base total" label="Clientes" accent="blue" />
      <app-stat-card icon="warning" [value]="data.productosBajoStock().length + ''" sub="Reposición sugerida" label="Bajo stock" accent="red" />
      <app-stat-card icon="pending_actions" [value]="soles(pendienteComisiones())" sub="Por liquidar" label="Comisiones" accent="gold" />
    </div>

    <div class="assistant-grid">
      <section class="card chat-card">
        <div class="card-head chat-head">
          <div class="row gap-10">
            <span class="bot-avatar"><span class="material-symbols-rounded">smart_toy</span></span>
            <div><h3>Asistente de gestión</h3><p>Pregúntame sobre tus datos</p></div>
          </div>
          <span class="online"><span></span>En línea</span>
        </div>

        <div class="chat-body">
          @for (m of mensajes(); track $index) {
            <div class="msg" [class.user]="m.autor === 'usuario'">
              @if (m.autor === 'asistente') {
                <span class="msg-avatar"><span class="material-symbols-rounded">smart_toy</span></span>
              }
              <div class="bubble">
                <p>{{ m.texto }}</p>
                <small>{{ m.hora }}</small>
              </div>
            </div>
          }
          @if (escribiendo()) {
            <div class="msg">
              <span class="msg-avatar"><span class="material-symbols-rounded">smart_toy</span></span>
              <div class="bubble typing"><span></span><span></span><span></span></div>
            </div>
          }
          <div id="chat-bottom"></div>
        </div>

        <div class="suggestions">
          @for (s of sugerencias; track s.texto) {
            <button type="button" class="suggestion" (click)="preguntar(s.texto)">
              <span class="material-symbols-rounded">{{ s.icono }}</span>{{ s.label }}
            </button>
          }
        </div>

        <div class="chat-input">
          <input type="text" [(ngModel)]="texto" (keyup.enter)="enviar()" placeholder="Escribe tu pregunta…" [disabled]="escribiendo()" />
          <button type="button" class="btn btn-primary" (click)="enviar()" [disabled]="escribiendo() || !texto.trim()">
            <span class="material-symbols-rounded">send</span>
          </button>
        </div>
      </section>

      <section class="card context-card">
        <div class="card-head"><div><h3>Contexto del negocio</h3><p>Datos que analiza el asistente</p></div></div>
        <div class="card-body">
          <div class="ctx-line"><span>Ingresos del mes</span><strong>{{ soles(data.ingresosMes()) }}</strong></div>
          <div class="ctx-line"><span>Mes anterior</span><strong>{{ soles(data.ingresosMesAnterior()) }}</strong></div>
          <div class="ctx-line"><span>Citas de hoy</span><strong>{{ data.citasHoy().length }}</strong></div>
          <div class="ctx-line"><span>Servicios completados (mes)</span><strong>{{ completadasMes() }}</strong></div>
          <div class="ctx-line"><span>Ticket promedio</span><strong>{{ soles(ticketPromedio()) }}</strong></div>
          <div class="ctx-line"><span>Clientes en riesgo</span><strong>{{ data.clientesInactivos().length }}</strong></div>

          <p class="eyebrow mt-16">Notas</p>
          <div class="disclaimer">
            <span class="material-symbols-rounded">info</span>
            <p>Este asistente es una demostración con lógica local sobre tus datos simulados. No se conecta a servicios de IA externos.</p>
          </div>
        </div>
      </section>
    </div>
  `,
})
export class AdminAsistenteComponent {
  readonly data = inject(DataService);
  readonly soles = soles;
  readonly numero = numero;

  readonly sugerencias = [
    { label: '¿Cómo van los ingresos?', texto: '¿Cómo van los ingresos de este mes?', icono: 'trending_up' },
    { label: 'Mejor barbero', texto: '¿Quién es el barbero con mejor rendimiento?', icono: 'workspace_premium' },
    { label: 'Servicios más pedidos', texto: '¿Qué servicios tienen más demanda?', icono: 'content_cut' },
    { label: 'Clientes en riesgo', texto: '¿Qué clientes están inactivos?', icono: 'person_off' },
    { label: 'Inventario bajo', texto: '¿Qué productos necesito reponer?', icono: 'inventory_2' },
    { label: 'Recomendaciones', texto: 'Dame recomendaciones para mejorar el negocio', icono: 'lightbulb' },
  ];

  readonly mensajes = signal<Mensaje[]>([
    {
      autor: 'asistente',
      texto:
        'Hola, soy tu asistente de gestión de La Bóveda. Puedo analizar ingresos, rendimiento de barberos, servicios, clientes, inventario y comisiones. ¿Qué quieres revisar?',
      hora: this.hora(),
    },
  ]);
  readonly escribiendo = signal(false);
  texto = '';

  completadasMes(): number {
    const d = new Date(`${this.data.hoy()}T00:00:00`);
    return this.data.serviciosCompletadosEnRango(isoDate(new Date(d.getFullYear(), d.getMonth(), 1)), this.data.hoy());
  }
  ticketPromedio(): number {
    const d = new Date(`${this.data.hoy()}T00:00:00`);
    const desde = isoDate(new Date(d.getFullYear(), d.getMonth(), 1));
    const ventas = this.data.ventasEnRango(desde, this.data.hoy());
    return ventas.length ? this.data.ingresosEnRango(desde, this.data.hoy()) / ventas.length : 0;
  }
  pendienteComisiones(): number {
    return this.data.comisiones().filter((c) => c.estado === 'pendiente').reduce((a, c) => a + c.monto, 0);
  }

  private hora(): string {
    return new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
  }

  enviar(): void {
    const pregunta = this.texto.trim();
    if (!pregunta || this.escribiendo()) return;
    this.texto = '';
    this.preguntar(pregunta);
  }

  preguntar(pregunta: string): void {
    if (this.escribiendo()) return;
    this.mensajes.update((list) => [...list, { autor: 'usuario', texto: pregunta, hora: this.hora() }]);
    this.texto = '';
    this.escribiendo.set(true);
    this.scroll();
    setTimeout(() => {
      const respuesta = this.generarRespuesta(pregunta);
      this.mensajes.update((list) => [...list, { autor: 'asistente', texto: respuesta, hora: this.hora() }]);
      this.escribiendo.set(false);
      this.scroll();
    }, 750 + Math.random() * 550);
  }

  private scroll(): void {
    setTimeout(() => document.getElementById('chat-bottom')?.scrollIntoView({ behavior: 'smooth' }), 40);
  }

  private generarRespuesta(pregunta: string): string {
    const q = pregunta
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    const hoy = this.data.hoy();
    const d = new Date(`${hoy}T00:00:00`);
    const desdeMes = isoDate(new Date(d.getFullYear(), d.getMonth(), 1));
    const ranking = this.data.rankingBarberos(desdeMes, hoy);
    const top = this.data.topServicios(desdeMes, hoy, 3);
    const bajos = this.data.productosBajoStock();
    const inactivos = this.data.clientesInactivos();

    if (this.tiene(q, ['ingreso', 'factur', 'venta', 'ganancia', 'plata', 'dinero', 'como va', 'resumen'])) {
      const actual = this.data.ingresosMes();
      const anterior = this.data.ingresosMesAnterior();
      const dif = anterior ? ((actual - anterior) / anterior) * 100 : 0;
      return `Este mes registras ${soles(actual)} en ingresos, frente a ${soles(anterior)} del mes anterior (${dif >= 0 ? '+' : ''}${dif.toFixed(1)}%). Se completaron ${this.completadasMes()} servicios y el ticket promedio es ${soles(this.ticketPromedio())}. ${
        dif >= 0
          ? 'La tendencia es positiva: mantén la ocupación de las tardes.'
          : 'La tendencia es negativa: conviene activar una campaña de reactivación y promocionar combos.'
      }`;
    }

    if (this.tiene(q, ['barbero', 'ranking', 'mejor', 'equipo', 'rendimiento'])) {
      if (!ranking.length) return 'Aún no hay atenciones este mes para calcular el ranking de barberos.';
      const lineas = ranking
        .map((r, i) => `${i + 1}. ${this.data.barberoPorId(r.barberoId)?.nombre ?? 'Barbero'} — ${soles(r.ingresos)} (${r.completadas} atenciones)`)
        .join('\n');
      return `Ranking del mes por ingresos:\n${lineas}\n\nEl de mejor rendimiento es ${this.data.barberoPorId(ranking[0].barberoId)?.nombre}, con ${soles(ranking[0].ingresos)} generados.`;
    }

    if (this.tiene(q, ['servicio', 'demanda', 'pedido', 'popular', 'corte', 'vip'])) {
      if (!top.length) return 'Todavía no hay servicios registrados este mes.';
      const lineas = top.map((s, i) => `${i + 1}. ${s.nombre} — ${soles(s.total)}`).join('\n');
      const vip = this.data.config().vipPrecio;
      return `Los servicios con mayor demanda del mes son:\n${lineas}\n\nEl Servicio VIP está configurado en ${soles(vip)}. Te recomiendo impulsarlo con un beneficio exclusivo para clientes frecuentes.`;
    }

    if (this.tiene(q, ['inactiv', 'riesgo', 'reactiv', 'perd', 'no vienen', 'cliente'])) {
      if (!inactivos.length) return 'Buenas noticias: no tienes clientes inactivos en este momento.';
      const nombres = inactivos.slice(0, 5).map((c) => c.nombre).join(', ');
      return `Tienes ${inactivos.length} clientes sin visitas recientes (más de ${this.data.config().segmentos.inactivoDias} días). Entre ellos: ${nombres}.\n\nSugerencia: lanza una campaña de reactivación con un beneficio por tiempo limitado; en CRM puedes crear el envío por segmento.`;
    }

    if (this.tiene(q, ['stock', 'inventario', 'reponer', 'producto', 'agot'])) {
      if (!bajos.length) return 'Tu inventario está en niveles óptimos, sin productos por debajo del mínimo.';
      const lineas = bajos.map((p) => `• ${p.nombre}: ${p.stock} unidades (mínimo ${p.stockMinimo})`).join('\n');
      return `Productos que requieren reposición:\n${lineas}\n\nTe sugiero registrar una entrada de stock desde el módulo Inventario para evitar quiebres de venta.`;
    }

    if (this.tiene(q, ['comision', 'liquid', 'pagar', 'pago'])) {
      const pendiente = this.pendienteComisiones();
      const porBarbero = this.data
        .barberos()
        .map((b) => ({ b, monto: this.data.comisionesPendientesBarbero(b.id) }))
        .filter((x) => x.monto > 0)
        .sort((a, b) => b.monto - a.monto);
      const detalle = porBarbero.map((x) => `• ${x.b.nombre}: ${soles(x.monto)}`).join('\n');
      return pendiente > 0
        ? `Hay ${soles(pendiente)} en comisiones pendientes de liquidar:\n${detalle}\n\nPuedes liquidarlas desde el módulo Comisiones.`
        : 'No tienes comisiones pendientes de liquidación. Todo está al día.';
    }

    if (this.tiene(q, ['cita', 'agenda', 'hoy', 'reserva'])) {
      const citasHoy = this.data.citasHoy();
      const confirmadas = citasHoy.filter((c) => c.estado !== 'cancelada').length;
      return `Hoy tienes ${confirmadas} cita(s) vigente(s) de ${citasHoy.length} registradas. ${confirmadas > 0 ? 'Revisa la agenda para confirmar las pendientes y evitar ausencias.' : 'Aprovecha para promocionar horarios libres del día.'}`;
    }

    if (this.tiene(q, ['recom', 'mejorar', 'crecer', 'consejo', 'suger', 'estrategia', 'aumentar'])) {
      const pctIngreso = this.data.ingresosMes();
      return `Basado en tus datos actuales, te recomiendo:\n1. Reactivar a ${inactivos.length} cliente(s) inactivo(s) con una campaña segmentada.\n2. Reponer ${bajos.length} producto(s) en bajo stock para no perder ventas.\n3. Impulsar el Servicio VIP (${soles(this.data.config().vipPrecio)}) entre clientes frecuentes.\n4. Liquidar ${soles(this.pendienteComisiones())} en comisiones para mantener la motivación del equipo.\n\nCon ${soles(pctIngreso)} facturados este mes, el foco debería estar en aumentar la frecuencia de visita y el ticket promedio (${soles(this.ticketPromedio())}).`;
    }

    return `Puedo ayudarte con información del negocio. Prueba preguntándome por:\n• Ingresos y facturación del mes\n• Ranking y rendimiento de barberos\n• Servicios con más demanda\n• Clientes inactivos o en riesgo\n• Productos con bajo stock\n• Comisiones pendientes\n• Recomendaciones para crecer`;
  }

  private tiene(q: string, claves: string[]): boolean {
    return claves.some((k) => q.includes(k));
  }
}
