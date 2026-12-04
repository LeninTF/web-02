import { computed, effect, Injectable, signal } from '@angular/core';
import {
  Atencion,
  Barbero,
  Campana,
  Cita,
  Cliente,
  Comision,
  ConfigNegocio,
  EstadoCita,
  MetodoPago,
  MovimientoStock,
  Notificacion,
  Pago,
  Producto,
  Recompensa,
  ResumenBarbero,
  RewardMovimiento,
  Servicio,
  Venta,
} from '../models';
import {
  ATENCIONES,
  BARBEROS,
  CAMPANAS,
  CITAS,
  CLIENTES,
  COMISIONES,
  CONFIG,
  fechaLarga,
  hoy,
  isoDate,
  MOVIMIENTOS_STOCK,
  NOTIFICACIONES,
  PAGOS,
  PRODUCTOS,
  RECOMPENSAS,
  REWARDS,
  SERVICIOS,
  sumarDias,
  VENTAS,
} from '../../data/mock-data';
import { NivelRewards } from '../models';

const STORAGE_KEY = 'boveda_state_v1';

interface PersistedState {
  seedDate: string;
  clientes: Cliente[];
  barberos: Barbero[];
  servicios: Servicio[];
  citas: Cita[];
  atenciones: Atencion[];
  ventas: Venta[];
  pagos: Pago[];
  comisiones: Comision[];
  productos: Producto[];
  movimientosStock: MovimientoStock[];
  rewards: RewardMovimiento[];
  recompensas: Recompensa[];
  notificaciones: Notificacion[];
  campanas: Campana[];
  config: ConfigNegocio;
}

export interface NuevaAtencionPayload {
  citaId?: string;
  clienteId?: string;
  clienteNombre?: string;
  barberoId: string;
  servicioId: string;
  productos: { productoId: string; cantidad: number }[];
  metodoPago: MetodoPago;
  notas?: string;
  canal: 'reserva' | 'walkin';
}

export interface NuevaVentaPayload {
  clienteId?: string;
  barberoId?: string;
  productos: { productoId: string; cantidad: number }[];
  metodoPago: MetodoPago;
}

function deepClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function timeToMin(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

function minToTime(m: number): string {
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return `${`${h}`.padStart(2, '0')}:${`${mm}`.padStart(2, '0')}`;
}

function dateOnly(iso: string): string {
  return iso.slice(0, 10);
}

@Injectable({ providedIn: 'root' })
export class DataService {
  readonly clientes = signal<Cliente[]>(deepClone(CLIENTES));
  readonly barberos = signal<Barbero[]>(deepClone(BARBEROS));
  readonly servicios = signal<Servicio[]>(deepClone(SERVICIOS));
  readonly citas = signal<Cita[]>(deepClone(CITAS));
  readonly atenciones = signal<Atencion[]>(deepClone(ATENCIONES));
  readonly ventas = signal<Venta[]>(deepClone(VENTAS));
  readonly pagos = signal<Pago[]>(deepClone(PAGOS));
  readonly comisiones = signal<Comision[]>(deepClone(COMISIONES));
  readonly productos = signal<Producto[]>(deepClone(PRODUCTOS));
  readonly movimientosStock = signal<MovimientoStock[]>(deepClone(MOVIMIENTOS_STOCK));
  readonly rewards = signal<RewardMovimiento[]>(deepClone(REWARDS));
  readonly recompensas = signal<Recompensa[]>(deepClone(RECOMPENSAS));
  readonly notificaciones = signal<Notificacion[]>(deepClone(NOTIFICACIONES));
  readonly campanas = signal<Campana[]>(deepClone(CAMPANAS));
  readonly config = signal<ConfigNegocio>(deepClone(CONFIG));

  readonly hoy = signal(hoy());

  constructor() {
    this.cargarEstado();
    effect(() => {
      const state: PersistedState = {
        seedDate: this.hoy(),
        clientes: this.clientes(),
        barberos: this.barberos(),
        servicios: this.servicios(),
        citas: this.citas(),
        atenciones: this.atenciones(),
        ventas: this.ventas(),
        pagos: this.pagos(),
        comisiones: this.comisiones(),
        productos: this.productos(),
        movimientosStock: this.movimientosStock(),
        rewards: this.rewards(),
        recompensas: this.recompensas(),
        notificaciones: this.notificaciones(),
        campanas: this.campanas(),
        config: this.config(),
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        /* almacenamiento no disponible */
      }
    });
  }

  private cargarEstado(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const state = JSON.parse(raw) as PersistedState;
      this.clientes.set(state.clientes);
      this.barberos.set(state.barberos);
      this.servicios.set(state.servicios);
      this.citas.set(state.citas);
      this.atenciones.set(state.atenciones);
      this.ventas.set(state.ventas);
      this.pagos.set(state.pagos);
      this.comisiones.set(state.comisiones);
      this.productos.set(state.productos);
      this.movimientosStock.set(state.movimientosStock);
      this.rewards.set(state.rewards);
      this.recompensas.set(state.recompensas);
      this.notificaciones.set(state.notificaciones);
      this.campanas.set(state.campanas);
      this.config.set(state.config);
    } catch {
      /* datos corruptos: se conservan los mocks */
    }
  }

  resetDemo(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.clientes.set(deepClone(CLIENTES));
    this.barberos.set(deepClone(BARBEROS));
    this.servicios.set(deepClone(SERVICIOS));
    this.citas.set(deepClone(CITAS));
    this.atenciones.set(deepClone(ATENCIONES));
    this.ventas.set(deepClone(VENTAS));
    this.pagos.set(deepClone(PAGOS));
    this.comisiones.set(deepClone(COMISIONES));
    this.productos.set(deepClone(PRODUCTOS));
    this.movimientosStock.set(deepClone(MOVIMIENTOS_STOCK));
    this.rewards.set(deepClone(REWARDS));
    this.recompensas.set(deepClone(RECOMPENSAS));
    this.notificaciones.set(deepClone(NOTIFICACIONES));
    this.campanas.set(deepClone(CAMPANAS));
    this.config.set(deepClone(CONFIG));
  }

  private id(prefix: string): string {
    return `${prefix}${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
  }

  // ---------- Catálogos ----------
  clientePorId(id?: string): Cliente | undefined {
    return this.clientes().find((c) => c.id === id);
  }
  barberoPorId(id?: string): Barbero | undefined {
    return this.barberos().find((b) => b.id === id);
  }
  servicioPorId(id?: string): Servicio | undefined {
    return this.servicios().find((s) => s.id === id);
  }
  productoPorId(id?: string): Producto | undefined {
    return this.productos().find((p) => p.id === id);
  }
  barberosActivos(): Barbero[] {
    return this.barberos().filter((b) => b.activo);
  }
  serviciosActivos(): Servicio[] {
    return this.servicios().filter((s) => s.activo);
  }

  // ---------- Citas ----------
  crearReserva(payload: {
    clienteId: string;
    barberoId: string;
    servicioId: string;
    fecha: string;
    hora: string;
    notas?: string;
  }): Cita {
    const servicio = this.servicioPorId(payload.servicioId);
    if (!servicio) throw new Error('Servicio no encontrado');
    const cita: Cita = {
      id: this.id('cita'),
      clienteId: payload.clienteId,
      barberoId: payload.barberoId,
      servicioId: payload.servicioId,
      fecha: payload.fecha,
      hora: payload.hora,
      duracionMin: servicio.duracionMin,
      precio: servicio.precio,
      estado: 'pendiente',
      canal: 'reserva',
      notas: payload.notas,
      creadaEn: new Date().toISOString(),
    };
    this.citas.update((list) => [...list, cita]);
    this.notificaciones.update((list) => [
      {
        id: this.id('n'),
        para: 'barbero',
        titulo: 'Nueva reserva',
        mensaje: `${this.clientePorId(payload.clienteId)?.nombre ?? 'Cliente'} reservó ${servicio.nombre} para el ${fechaLarga(payload.fecha)} a las ${payload.hora}.`,
        fecha: new Date().toISOString(),
        leida: false,
        tipo: 'info',
      },
      ...list,
    ]);
    return cita;
  }

  cambiarEstadoCita(citaId: string, estado: EstadoCita): void {
    this.citas.update((list) => list.map((c) => (c.id === citaId ? { ...c, estado } : c)));
  }

  cancelarCita(citaId: string): void {
    this.cambiarEstadoCita(citaId, 'cancelada');
    const cita = this.citas().find((c) => c.id === citaId);
    if (cita) {
      this.notificaciones.update((list) => [
        {
          id: this.id('n'),
          para: 'cliente',
          titulo: 'Reserva cancelada',
          mensaje: `Tu cita del ${fechaLarga(cita.fecha)} a las ${cita.hora} fue cancelada.`,
          fecha: new Date().toISOString(),
          leida: false,
          tipo: 'alerta',
        },
        ...list,
      ]);
    }
  }

  editarCita(citaId: string, cambios: Partial<Cita>): void {
    this.citas.update((list) =>
      list.map((c) => (c.id === citaId ? { ...c, ...cambios } : c)),
    );
  }

  crearCitaManual(payload: {
    clienteId: string;
    barberoId: string;
    servicioId: string;
    fecha: string;
    hora: string;
    notas?: string;
  }): Cita {
    const cita = this.crearReserva(payload);
    this.cambiarEstadoCita(cita.id, 'confirmada');
    return cita;
  }

  disponibilidad(barberoId: string, fecha: string, duracionMin: number): string[] {
    const fechaObj = new Date(`${fecha}T00:00:00`);
    const diaNombre = fechaObj.toLocaleDateString('es-PE', { weekday: 'long' });
    const diaCap = diaNombre.charAt(0).toUpperCase() + diaNombre.slice(1);
    const horario = this.config().horario.find((h) => h.dia === diaCap);
    if (!horario || !horario.activo) return [];
    const inicio = timeToMin(horario.apertura);
    const fin = timeToMin(horario.cierre);
    const ocupados = this.citas().filter(
      (c) => c.barberoId === barberoId && c.fecha === fecha && c.estado !== 'cancelada',
    );
    const ahora = new Date();
    const esHoy = fecha === isoDate(ahora);
    const minAhora = ahora.getHours() * 60 + ahora.getMinutes();
    const slots: string[] = [];
    for (let m = inicio; m + duracionMin <= fin; m += 30) {
      if (esHoy && m <= minAhora + 15) continue;
      const solapa = ocupados.some((c) => {
        const cInicio = timeToMin(c.hora);
        const cFin = cInicio + c.duracionMin;
        return m < cFin && m + duracionMin > cInicio;
      });
      if (!solapa) slots.push(minToTime(m));
    }
    return slots;
  }

  conflictoHorario(
    barberoId: string,
    fecha: string,
    hora: string,
    duracionMin: number,
    excluirCitaId?: string,
  ): boolean {
    const inicio = timeToMin(hora);
    const fin = inicio + duracionMin;
    return this.citas().some((c) => {
      if (c.barberoId !== barberoId || c.fecha !== fecha) return false;
      if (c.estado === 'cancelada') return false;
      if (excluirCitaId && c.id === excluirCitaId) return false;
      const cInicio = timeToMin(c.hora);
      const cFin = cInicio + c.duracionMin;
      return inicio < cFin && fin > cInicio;
    });
  }

  citasDeCliente(clienteId: string): Cita[] {
    return this.citas()
      .filter((c) => c.clienteId === clienteId)
      .sort((a, b) => `${b.fecha}${b.hora}`.localeCompare(`${a.fecha}${a.hora}`));
  }

  proximaCitaCliente(clienteId: string): Cita | undefined {
    return this.citas()
      .filter(
        (c) =>
          c.clienteId === clienteId &&
          c.fecha >= this.hoy() &&
          (c.estado === 'pendiente' || c.estado === 'confirmada'),
      )
      .sort((a, b) => `${a.fecha}${a.hora}`.localeCompare(`${b.fecha}${b.hora}`))[0];
  }

  citasDeBarbero(barberoId: string, fecha?: string): Cita[] {
    return this.citas()
      .filter((c) => c.barberoId === barberoId && (!fecha || c.fecha === fecha))
      .sort((a, b) => `${a.fecha}${a.hora}`.localeCompare(`${b.fecha}${b.hora}`));
  }

  citasEnRango(desde: string, hasta: string): Cita[] {
    return this.citas().filter((c) => c.fecha >= desde && c.fecha <= hasta);
  }

  // ---------- Atenciones / ventas ----------
  completarAtencion(payload: NuevaAtencionPayload): Atencion {
    const servicio = this.servicioPorId(payload.servicioId);
    const barbero = this.barberoPorId(payload.barberoId);
    if (!servicio || !barbero) throw new Error('Datos de atención inválidos');
    const cliente = this.clientePorId(payload.clienteId);
    const clienteNombre = cliente?.nombre ?? payload.clienteNombre ?? 'Cliente walk-in';

    const productos: Atencion['productos'] = [];
    for (const item of payload.productos) {
      const prod = this.productoPorId(item.productoId);
      if (!prod || item.cantidad <= 0) continue;
      productos.push({
        productoId: prod.id,
        nombre: prod.nombre,
        cantidad: item.cantidad,
        precioUnit: prod.precio,
        costoUnit: prod.costo,
      });
    }
    const importeProductos = productos.reduce((a, p) => a + p.precioUnit * p.cantidad, 0);
    const importeTotal = servicio.precio + importeProductos;
    const pct = barbero.comisionPct;
    const ahora = new Date();
    const atencionId = this.id('aten');
    const ventaId = this.id('ven');

    const atencion: Atencion = {
      id: atencionId,
      citaId: payload.citaId,
      clienteId: payload.clienteId,
      clienteNombre,
      barberoId: barbero.id,
      servicioId: servicio.id,
      servicioNombre: servicio.nombre,
      productos,
      importeServicio: servicio.precio,
      importeProductos,
      importeTotal,
      comisionPct: pct,
      comisionMonto: +(importeTotal * (pct / 100)).toFixed(2),
      inicio: ahora.toISOString(),
      fin: ahora.toISOString(),
      notas: payload.notas,
      canal: payload.canal,
      metodoPago: payload.metodoPago,
    };

    const items: Venta['items'] = [
      {
        tipo: 'servicio',
        refId: servicio.id,
        nombre: servicio.nombre,
        cantidad: 1,
        precioUnit: servicio.precio,
        subtotal: servicio.precio,
      },
      ...productos.map((p) => ({
        tipo: 'producto' as const,
        refId: p.productoId,
        nombre: p.nombre,
        cantidad: p.cantidad,
        precioUnit: p.precioUnit,
        subtotal: p.precioUnit * p.cantidad,
      })),
    ];

    const venta: Venta = {
      id: ventaId,
      fecha: ahora.toISOString(),
      clienteId: payload.clienteId,
      clienteNombre,
      barberoId: barbero.id,
      barberoNombre: barbero.nombre,
      items,
      total: importeTotal,
      metodoPago: payload.metodoPago,
      tipo: productos.length ? 'mixto' : 'servicio',
      origen: payload.canal === 'walkin' ? 'walkin' : 'cita',
      citaId: payload.citaId,
    };

    const comision: Comision = {
      id: this.id('com'),
      barberoId: barbero.id,
      atencionId,
      ventaId,
      base: importeTotal,
      pct,
      monto: atencion.comisionMonto,
      fecha: ahora.toISOString(),
      estado: 'pendiente',
    };

    this.atenciones.update((list) => [atencion, ...list]);
    this.ventas.update((list) => [venta, ...list]);
    this.pagos.update((list) => [
      { id: this.id('pag'), ventaId, metodo: payload.metodoPago, monto: importeTotal, fecha: ahora.toISOString() },
      ...list,
    ]);
    this.comisiones.update((list) => [comision, ...list]);
    this.descontarStock(productos.map((p) => ({ productoId: p.productoId, cantidad: p.cantidad })), `Venta ${ventaId}`);
    if (payload.clienteId) {
      this.acumularPuntos(payload.clienteId, importeTotal, ventaId, `Atención: ${servicio.nombre}`);
    }
    if (payload.citaId) {
      this.citas.update((list) =>
        list.map((c) => (c.id === payload.citaId ? { ...c, estado: 'completada', ventaId } : c)),
      );
    } else if (payload.canal === 'walkin') {
      this.citas.update((list) => [
        ...list,
        {
          id: this.id('cita'),
          clienteId: payload.clienteId ?? '',
          barberoId: barbero.id,
          servicioId: servicio.id,
          fecha: isoDate(ahora),
          hora: `${`${ahora.getHours()}`.padStart(2, '0')}:${`${ahora.getMinutes()}`.padStart(2, '0')}`,
          duracionMin: servicio.duracionMin,
          precio: servicio.precio,
          estado: 'completada',
          canal: 'walkin',
          creadaEn: ahora.toISOString(),
          ventaId,
          clienteWalkInNombre: clienteNombre,
        },
      ]);
    }
    return atencion;
  }

  registrarVenta(payload: NuevaVentaPayload): Venta {
    const ahora = new Date();
    const cliente = this.clientePorId(payload.clienteId);
    const barbero = this.barberoPorId(payload.barberoId);
    const items: Venta['items'] = [];
    for (const item of payload.productos) {
      const prod = this.productoPorId(item.productoId);
      if (!prod || item.cantidad <= 0) continue;
      items.push({
        tipo: 'producto',
        refId: prod.id,
        nombre: prod.nombre,
        cantidad: item.cantidad,
        precioUnit: prod.precio,
        subtotal: prod.precio * item.cantidad,
      });
    }
    const total = items.reduce((a, i) => a + i.subtotal, 0);
    const ventaId = this.id('vprod');
    const venta: Venta = {
      id: ventaId,
      fecha: ahora.toISOString(),
      clienteId: payload.clienteId,
      clienteNombre: cliente?.nombre ?? 'Cliente mostrador',
      barberoId: payload.barberoId,
      barberoNombre: barbero?.nombre ?? 'Venta de mostrador',
      items,
      total,
      metodoPago: payload.metodoPago,
      tipo: 'producto',
      origen: 'mostrador',
    };
    this.ventas.update((list) => [venta, ...list]);
    this.pagos.update((list) => [
      { id: this.id('pag'), ventaId, metodo: payload.metodoPago, monto: total, fecha: ahora.toISOString() },
      ...list,
    ]);
    this.descontarStock(
      payload.productos.map((p) => ({ productoId: p.productoId, cantidad: p.cantidad })),
      `Venta ${ventaId}`,
    );
    if (barbero && total > 0) {
      this.comisiones.update((list) => [
        {
          id: this.id('com'),
          barberoId: barbero.id,
          ventaId,
          base: total,
          pct: barbero.comisionPct,
          monto: +(total * (barbero.comisionPct / 100)).toFixed(2),
          fecha: ahora.toISOString(),
          estado: 'pendiente',
        },
        ...list,
      ]);
    }
    if (payload.clienteId) {
      this.acumularPuntos(payload.clienteId, total, ventaId, 'Compra de productos');
    }
    return venta;
  }

  private descontarStock(items: { productoId: string; cantidad: number }[], motivo: string): void {
    const movimientos: MovimientoStock[] = [];
    this.productos.update((list) =>
      list.map((p) => {
        const item = items.find((i) => i.productoId === p.id);
        if (!item) return p;
        movimientos.push({
          id: this.id('mov'),
          productoId: p.id,
          tipo: 'salida',
          cantidad: item.cantidad,
          motivo,
          fecha: new Date().toISOString(),
        });
        return { ...p, stock: Math.max(0, p.stock - item.cantidad) };
      }),
    );
    if (movimientos.length) this.movimientosStock.update((list) => [...movimientos, ...list]);
  }

  registrarMovimientoStock(productoId: string, tipo: 'entrada' | 'salida' | 'ajuste', cantidad: number, motivo: string): void {
    const mov: MovimientoStock = {
      id: this.id('mov'),
      productoId,
      tipo,
      cantidad,
      motivo,
      fecha: new Date().toISOString(),
    };
    this.productos.update((list) =>
      list.map((p) => {
        if (p.id !== productoId) return p;
        const delta = tipo === 'entrada' ? cantidad : tipo === 'salida' ? -cantidad : cantidad - p.stock;
        return { ...p, stock: Math.max(0, p.stock + delta) };
      }),
    );
    this.movimientosStock.update((list) => [mov, ...list]);
  }

  private acumularPuntos(clienteId: string, importe: number, ventaId: string, descripcion: string): void {
    const cfg = this.config().rewards;
    const factor = importe >= cfg.consumoDobleDesde ? 2 : 1;
    const puntos = Math.round(importe * cfg.puntosPorSol * factor);
    if (puntos <= 0) return;
    this.rewards.update((list) => [
      {
        id: this.id('rw'),
        clienteId,
        tipo: 'acumulacion',
        puntos,
        descripcion,
        fecha: new Date().toISOString(),
        ventaId,
      },
      ...list,
    ]);
  }

  // ---------- Rewards ----------
  puntosCliente(clienteId: string): number {
    return this.rewards()
      .filter((r) => r.clienteId === clienteId)
      .reduce((a, r) => a + r.puntos, 0);
  }

  movimientosCliente(clienteId: string): RewardMovimiento[] {
    return this.rewards()
      .filter((r) => r.clienteId === clienteId)
      .sort((a, b) => b.fecha.localeCompare(a.fecha));
  }

  nivelCliente(clienteId: string): NivelRewards {
    const puntos = this.puntosCliente(clienteId);
    const niveles = [...this.config().rewards.niveles].sort((a, b) => a.minPuntos - b.minPuntos);
    let actual = niveles[0];
    for (const n of niveles) if (puntos >= n.minPuntos) actual = n;
    return actual;
  }

  siguienteNivel(clienteId: string): NivelRewards | undefined {
    const puntos = this.puntosCliente(clienteId);
    const niveles = [...this.config().rewards.niveles].sort((a, b) => a.minPuntos - b.minPuntos);
    return niveles.find((n) => n.minPuntos > puntos);
  }

  canjearRecompensa(clienteId: string, recompensaId: string): boolean {
    const recompensa = this.recompensas().find((r) => r.id === recompensaId);
    if (!recompensa) return false;
    if (this.puntosCliente(clienteId) < recompensa.costoPuntos) return false;
    this.rewards.update((list) => [
      {
        id: this.id('rw'),
        clienteId,
        tipo: 'canje',
        puntos: -recompensa.costoPuntos,
        descripcion: `Canje: ${recompensa.nombre}`,
        fecha: new Date().toISOString(),
      },
      ...list,
    ]);
    return true;
  }

  // ---------- CRUD ----------
  guardarCliente(cliente: Cliente): Cliente {
    const existe = this.clientes().some((c) => c.id === cliente.id);
    if (existe) {
      this.clientes.update((list) => list.map((c) => (c.id === cliente.id ? cliente : c)));
    } else {
      const nuevo = { ...cliente, id: cliente.id || this.id('c') };
      this.clientes.update((list) => [nuevo, ...list]);
      return nuevo;
    }
    return cliente;
  }

  guardarBarbero(barbero: Barbero): void {
    this.barberos.update((list) =>
      list.some((b) => b.id === barbero.id)
        ? list.map((b) => (b.id === barbero.id ? barbero : b))
        : [...list, { ...barbero, id: barbero.id || this.id('b') }],
    );
  }

  guardarServicio(servicio: Servicio): void {
    this.servicios.update((list) =>
      list.some((s) => s.id === servicio.id)
        ? list.map((s) => (s.id === servicio.id ? servicio : s))
        : [...list, { ...servicio, id: servicio.id || this.id('s') }],
    );
  }

  guardarProducto(producto: Producto): void {
    this.productos.update((list) =>
      list.some((p) => p.id === producto.id)
        ? list.map((p) => (p.id === producto.id ? producto : p))
        : [...list, { ...producto, id: producto.id || this.id('p') }],
    );
  }

  guardarRecompensa(recompensa: Recompensa): void {
    this.recompensas.update((list) =>
      list.some((r) => r.id === recompensa.id)
        ? list.map((r) => (r.id === recompensa.id ? recompensa : r))
        : [...list, { ...recompensa, id: recompensa.id || this.id('r') }],
    );
  }

  liquidarComisiones(barberoId: string): void {
    this.comisiones.update((list) =>
      list.map((c) =>
        c.barberoId === barberoId && c.estado === 'pendiente' ? { ...c, estado: 'liquidada' } : c,
      ),
    );
  }

  crearCampana(campana: Omit<Campana, 'id'>): Campana {
    const nueva: Campana = { ...campana, id: this.id('cp') };
    this.campanas.update((list) => [nueva, ...list]);
    return nueva;
  }

  marcarNotificacionLeida(id: string): void {
    this.notificaciones.update((list) => list.map((n) => (n.id === id ? { ...n, leida: true } : n)));
  }

  actualizarConfig(parcial: Partial<ConfigNegocio>): void {
    this.config.update((c) => ({ ...c, ...parcial }));
  }

  actualizarComisionBarbero(barberoId: string, pct: number): void {
    this.barberos.update((list) =>
      list.map((b) => (b.id === barberoId ? { ...b, comisionPct: pct } : b)),
    );
  }

  // ---------- Analítica ----------
  ventasEnRango(desde: string, hasta: string): Venta[] {
    return this.ventas().filter((v) => {
      const d = dateOnly(v.fecha);
      return d >= desde && d <= hasta;
    });
  }

  ingresosEnRango(desde: string, hasta: string): number {
    return this.ventasEnRango(desde, hasta).reduce((a, v) => a + v.total, 0);
  }

  ingresosHoy(): number {
    const h = this.hoy();
    return this.ingresosEnRango(h, h);
  }

  ingresosMes(): number {
    const h = this.hoy();
    const prefijo = h.slice(0, 7);
    return this.ventas()
      .filter((v) => v.fecha.slice(0, 7) === prefijo)
      .reduce((a, v) => a + v.total, 0);
  }

  ingresosMesAnterior(): number {
    const d = new Date();
    d.setMonth(d.getMonth() - 1);
    const prefijo = isoDate(d).slice(0, 7);
    return this.ventas()
      .filter((v) => v.fecha.slice(0, 7) === prefijo)
      .reduce((a, v) => a + v.total, 0);
  }

  ticketPromedio(): number {
    const hoyStr = this.hoy();
    const desde = isoDate(sumarDias(new Date(), -30));
    const vs = this.ventasEnRango(desde, hoyStr);
    if (!vs.length) return 0;
    return vs.reduce((a, v) => a + v.total, 0) / vs.length;
  }

  citasHoy(): Cita[] {
    const h = this.hoy();
    return this.citas().filter((c) => c.fecha === h && c.estado !== 'cancelada');
  }

  citasHoyBarbero(barberoId: string): Cita[] {
    return this.citasHoy().filter((c) => c.barberoId === barberoId);
  }

  serviciosCompletadosEnRango(desde: string, hasta: string, barberoId?: string): number {
    return this.atenciones().filter((a) => {
      const d = dateOnly(a.fin);
      return d >= desde && d <= hasta && (!barberoId || a.barberoId === barberoId);
    }).length;
  }

  comisionesBarbero(barberoId: string): Comision[] {
    return this.comisiones().filter((c) => c.barberoId === barberoId);
  }

  comisionesPendientesBarbero(barberoId: string): number {
    return this.comisionesBarbero(barberoId)
      .filter((c) => c.estado === 'pendiente')
      .reduce((a, c) => a + c.monto, 0);
  }

  resumenBarberos(desde: string, hasta: string): ResumenBarbero[] {
    return this.barberos().map((b) => {
      const atenciones = this.atenciones().filter((a) => {
        const d = dateOnly(a.fin);
        return a.barberoId === b.id && d >= desde && d <= hasta;
      });
      const comisiones = this.comisiones().filter((c) => {
        const d = dateOnly(c.fecha);
        return c.barberoId === b.id && d >= desde && d <= hasta;
      });
      return {
        barberoId: b.id,
        citas: this.citas().filter((c) => {
          return c.barberoId === b.id && c.fecha >= desde && c.fecha <= hasta && c.estado !== 'cancelada';
        }).length,
        completadas: atenciones.length,
        ingresos: atenciones.reduce((a, x) => a + x.importeTotal, 0),
        comision: comisiones.reduce((a, x) => a + x.monto, 0),
      };
    });
  }

  serieIngresosPorDia(dias = 7): { labels: string[]; data: number[] } {
    const labels: string[] = [];
    const data: number[] = [];
    for (let i = dias - 1; i >= 0; i--) {
      const d = sumarDias(new Date(), -i);
      const iso = isoDate(d);
      labels.push(d.toLocaleDateString('es-PE', { weekday: 'short', day: 'numeric' }));
      data.push(+this.ingresosEnRango(iso, iso).toFixed(2));
    }
    return { labels, data };
  }

  serieIngresosPorMes(meses = 6): { labels: string[]; data: number[] } {
    const labels: string[] = [];
    const data: number[] = [];
    const ahora = new Date();
    for (let i = meses - 1; i >= 0; i--) {
      const d = new Date(ahora.getFullYear(), ahora.getMonth() - i, 1);
      const prefijo = isoDate(d).slice(0, 7);
      labels.push(d.toLocaleDateString('es-PE', { month: 'short', year: '2-digit' }));
      data.push(
        +this.ventas()
          .filter((v) => v.fecha.slice(0, 7) === prefijo)
          .reduce((a, v) => a + v.total, 0)
          .toFixed(2),
      );
    }
    return { labels, data };
  }

  topServicios(desde: string, hasta: string, limite = 5): { nombre: string; total: number }[] {
    const mapa = new Map<string, number>();
    for (const a of this.atenciones()) {
      const d = dateOnly(a.fin);
      if (d < desde || d > hasta) continue;
      mapa.set(a.servicioNombre, (mapa.get(a.servicioNombre) ?? 0) + 1);
    }
    return [...mapa.entries()]
      .map(([nombre, total]) => ({ nombre, total }))
      .sort((a, b) => b.total - a.total)
      .slice(0, limite);
  }

  ventasPorMetodo(desde: string, hasta: string): { metodo: MetodoPago; total: number }[] {
    const metodos: MetodoPago[] = ['Efectivo', 'Yape', 'Plin', 'Tarjeta'];
    const vs = this.ventasEnRango(desde, hasta);
    return metodos.map((metodo) => ({
      metodo,
      total: vs.filter((v) => v.metodoPago === metodo).reduce((a, v) => a + v.total, 0),
    }));
  }

  reservasVsWalkin(desde: string, hasta: string): { reservas: number; walkin: number } {
    const vs = this.ventasEnRango(desde, hasta).filter((v) => v.origen !== 'mostrador');
    return {
      reservas: vs.filter((v) => v.origen === 'cita').length,
      walkin: vs.filter((v) => v.origen === 'walkin').length,
    };
  }

  productosBajoStock(): Producto[] {
    return this.productos().filter((p) => p.stock <= p.stockMinimo);
  }

  statsCliente(clienteId: string): {
    visitas: number;
    gasto: number;
    ultimaVisita?: string;
    primeraVisita?: string;
    puntos: number;
    nivel: string;
    segmento: string;
  } {
    const atenciones = this.atenciones()
      .filter((a) => a.clienteId === clienteId)
      .sort((a, b) => b.fin.localeCompare(a.fin));
    const gasto = atenciones.reduce((a, x) => a + x.importeTotal, 0);
    const visitas = atenciones.length;
    const ultimaVisita = atenciones[0]?.fin;
    const primeraVisita = atenciones.length
      ? atenciones[atenciones.length - 1].fin
      : this.clientePorId(clienteId)?.fechaRegistro;
    const puntos = this.puntosCliente(clienteId);
    const nivel = this.nivelCliente(clienteId).nombre;
    return {
      visitas,
      gasto,
      ultimaVisita,
      primeraVisita,
      puntos,
      nivel,
      segmento: this.segmentoCliente(clienteId),
    };
  }

  segmentoCliente(clienteId: string): string {
    const s = this.clientes().find((c) => c.id === clienteId);
    const cfg = this.config().segmentos;
    const atenciones = this.atenciones()
      .filter((a) => a.clienteId === clienteId)
      .sort((a, b) => b.fin.localeCompare(a.fin));
    const visitas = atenciones.length;
    const gasto = atenciones.reduce((a, x) => a + x.importeTotal, 0);
    const ultima = atenciones[0]?.fin;
    const dias = ultima
      ? Math.floor((Date.now() - new Date(ultima).getTime()) / 86400000)
      : s
        ? Math.floor((Date.now() - new Date(s.fechaRegistro).getTime()) / 86400000)
        : 999;
    if (visitas === 0) return 'Nuevo';
    if (dias > cfg.inactivoDias) return 'Inactivo';
    if (gasto >= cfg.vipMinGasto && visitas >= cfg.frecuenteMinVisitas) return 'Alto valor';
    if (visitas >= cfg.frecuenteMinVisitas) return 'Frecuente';
    if (gasto >= cfg.vipMinGasto) return 'VIP';
    if (visitas <= cfg.nuevoMaxVisitas) return 'Nuevo';
    return 'Frecuente';
  }

  clientesPorSegmento(): { segmento: string; cantidad: number }[] {
    const mapa = new Map<string, number>();
    for (const c of this.clientes()) {
      const seg = this.segmentoCliente(c.id);
      mapa.set(seg, (mapa.get(seg) ?? 0) + 1);
    }
    return [...mapa.entries()].map(([segmento, cantidad]) => ({ segmento, cantidad }));
  }

  serieClientesNuevos(meses = 6): { labels: string[]; data: number[] } {
    const labels: string[] = [];
    const data: number[] = [];
    const ahora = new Date();
    for (let i = meses - 1; i >= 0; i--) {
      const d = new Date(ahora.getFullYear(), ahora.getMonth() - i, 1);
      const prefijo = isoDate(d).slice(0, 7);
      labels.push(d.toLocaleDateString('es-PE', { month: 'short' }));
      data.push(this.clientes().filter((c) => c.fechaRegistro.slice(0, 7) === prefijo).length);
    }
    return { labels, data };
  }

  rankingBarberos(desde: string, hasta: string): ResumenBarbero[] {
    return this.resumenBarberos(desde, hasta).sort((a, b) => b.ingresos - a.ingresos);
  }

  clientesInactivos(): Cliente[] {
    const cfg = this.config().segmentos;
    return this.clientes().filter((c) => {
      const atenciones = this.atenciones().filter((a) => a.clienteId === c.id);
      if (!atenciones.length) return true;
      const ultima = atenciones.map((a) => a.fin).sort().pop();
      if (!ultima) return true;
      return (Date.now() - new Date(ultima).getTime()) / 86400000 > cfg.inactivoDias;
    });
  }
}
