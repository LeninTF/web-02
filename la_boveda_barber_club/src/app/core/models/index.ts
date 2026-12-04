export type Rol = 'cliente' | 'barbero' | 'administrador';

export type EstadoCita =
  | 'pendiente'
  | 'confirmada'
  | 'en_atencion'
  | 'completada'
  | 'cancelada';

export type CanalCita = 'reserva' | 'walkin';

export type MetodoPago = 'Efectivo' | 'Yape' | 'Plin' | 'Tarjeta';

export interface Usuario {
  id: string;
  nombre: string;
  email: string;
  rol: Rol;
  telefono?: string;
  avatarColor: string;
  clienteId?: string;
  barberoId?: string;
}

export interface Cliente {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  fechaRegistro: string;
  notas?: string;
  preferencias?: string[];
  avatarColor: string;
}

export interface Barbero {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  especialidades: string[];
  serviciosIds: string[];
  activo: boolean;
  disponible: boolean;
  comisionPct: number;
  color: string;
  fechaIngreso: string;
  rating: number;
  esPropietario?: boolean;
}

export interface Servicio {
  id: string;
  nombre: string;
  descripcion: string;
  duracionMin: number;
  precio: number;
  activo: boolean;
  categoria: string;
  icono: string;
  color: string;
  precioConfigurable?: boolean;
}

export interface Cita {
  id: string;
  clienteId: string;
  barberoId: string;
  servicioId: string;
  fecha: string; // YYYY-MM-DD
  hora: string; // HH:mm
  duracionMin: number;
  precio: number;
  estado: EstadoCita;
  canal: CanalCita;
  notas?: string;
  creadaEn: string;
  ventaId?: string;
  clienteWalkInNombre?: string;
}

export interface ItemAtencion {
  productoId: string;
  nombre: string;
  cantidad: number;
  precioUnit: number;
  costoUnit: number;
}

export interface Atencion {
  id: string;
  citaId?: string;
  clienteId?: string;
  clienteNombre: string;
  barberoId: string;
  servicioId: string;
  servicioNombre: string;
  productos: ItemAtencion[];
  importeServicio: number;
  importeProductos: number;
  importeTotal: number;
  comisionPct: number;
  comisionMonto: number;
  inicio: string;
  fin: string;
  notas?: string;
  canal: CanalCita;
  metodoPago: MetodoPago;
}

export interface VentaItem {
  tipo: 'servicio' | 'producto';
  refId: string;
  nombre: string;
  cantidad: number;
  precioUnit: number;
  subtotal: number;
}

export interface Venta {
  id: string;
  fecha: string; // ISO datetime
  clienteId?: string;
  clienteNombre: string;
  barberoId?: string;
  barberoNombre: string;
  items: VentaItem[];
  total: number;
  metodoPago: MetodoPago;
  tipo: 'servicio' | 'producto' | 'mixto';
  origen: 'cita' | 'walkin' | 'mostrador';
  citaId?: string;
}

export interface Producto {
  id: string;
  nombre: string;
  sku: string;
  categoria: string;
  precio: number;
  costo: number;
  stock: number;
  stockMinimo: number;
  activo: boolean;
  icono: string;
}

export interface MovimientoStock {
  id: string;
  productoId: string;
  tipo: 'entrada' | 'salida' | 'ajuste';
  cantidad: number;
  motivo: string;
  fecha: string;
}

export interface Pago {
  id: string;
  ventaId: string;
  metodo: MetodoPago;
  monto: number;
  fecha: string;
}

export interface Comision {
  id: string;
  barberoId: string;
  atencionId?: string;
  ventaId?: string;
  base: number;
  pct: number;
  monto: number;
  fecha: string;
  estado: 'pendiente' | 'liquidada';
}

export interface RewardMovimiento {
  id: string;
  clienteId: string;
  tipo: 'acumulacion' | 'canje';
  puntos: number;
  descripcion: string;
  fecha: string;
  ventaId?: string;
}

export interface Recompensa {
  id: string;
  nombre: string;
  descripcion: string;
  costoPuntos: number;
  icono: string;
  activo: boolean;
}

export interface NivelRewards {
  nombre: 'Plata' | 'Oro' | 'Black';
  minPuntos: number;
  beneficios: string[];
}

export interface Notificacion {
  id: string;
  para: Rol | 'todos';
  titulo: string;
  mensaje: string;
  fecha: string;
  leida: boolean;
  tipo: 'info' | 'exito' | 'alerta';
}

export interface Campana {
  id: string;
  nombre: string;
  segmento: string;
  mensaje: string;
  fecha: string;
  destinatarios: number;
  estado: 'programada' | 'enviada' | 'borrador';
}

export interface ConfigNegocio {
  nombre: string;
  direccion: string;
  telefono: string;
  email: string;
  redes: { instagram: string; facebook: string };
  horario: { dia: string; apertura: string; cierre: string; activo: boolean }[];
  comisionDefault: number;
  comisionMaxima: number;
  vipPrecio: number;
  rewards: {
    puntosPorSol: number;
    consumoDobleDesde: number;
    niveles: NivelRewards[];
  };
  segmentos: {
    nuevoMaxVisitas: number;
    frecuenteMinVisitas: number;
    vipMinGasto: number;
    inactivoDias: number;
  };
}

export interface CategoriaSegmento {
  id: string;
  nombre: string;
  descripcion: string;
  color: string;
}

export interface ResumenBarbero {
  barberoId: string;
  citas: number;
  completadas: number;
  ingresos: number;
  comision: number;
}

export interface RangoFechas {
  desde: string;
  hasta: string;
}
