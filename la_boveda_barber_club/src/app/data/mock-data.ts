import {
  Atencion,
  Barbero,
  Campana,
  Cita,
  Cliente,
  Comision,
  ConfigNegocio,
  MetodoPago,
  MovimientoStock,
  Notificacion,
  Pago,
  Producto,
  Recompensa,
  RewardMovimiento,
  Servicio,
  Usuario,
  Venta,
} from '../core/models';

export function isoDate(d: Date): string {
  const y = d.getFullYear();
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function hoy(): string {
  return isoDate(new Date());
}

export function sumarDias(base: Date, dias: number): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + dias);
  return d;
}

export function fechaLarga(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('es-PE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = mulberry32(20260214);
const pick = <T>(arr: T[]): T => arr[Math.floor(rng() * arr.length)];
const int = (min: number, max: number) => Math.floor(rng() * (max - min + 1)) + min;

export const AVATAR_COLORS = [
  '#b08d57',
  '#7c8a7a',
  '#8a6f9e',
  '#c17d5a',
  '#5f7f9e',
  '#a86b6b',
  '#6f8f7d',
  '#9e8a5f',
];

export const CONFIG: ConfigNegocio = {
  nombre: 'La Bóveda Barber Club',
  direccion: 'Calle Ayacucho, Ica, Perú',
  telefono: '+51 956 214 880',
  email: 'hola@laboveda.demo',
  redes: { instagram: '@laboveda.barberclub', facebook: 'La Bóveda Barber Club' },
  horario: [
    { dia: 'Lunes', apertura: '09:00', cierre: '20:00', activo: true },
    { dia: 'Martes', apertura: '09:00', cierre: '20:00', activo: true },
    { dia: 'Miércoles', apertura: '09:00', cierre: '20:00', activo: true },
    { dia: 'Jueves', apertura: '09:00', cierre: '20:00', activo: true },
    { dia: 'Viernes', apertura: '09:00', cierre: '21:00', activo: true },
    { dia: 'Sábado', apertura: '09:00', cierre: '21:00', activo: true },
    { dia: 'Domingo', apertura: '10:00', cierre: '14:00', activo: false },
  ],
  comisionDefault: 50,
  comisionMaxima: 60,
  vipPrecio: 85,
  rewards: {
    puntosPorSol: 1,
    consumoDobleDesde: 35,
    niveles: [
      { nombre: 'Plata', minPuntos: 0, beneficios: ['Acumulación base de puntos', 'Atención preferente en reservas'] },
      { nombre: 'Oro', minPuntos: 350, beneficios: ['Acumulación doble desde S/ 35', 'Bebida de cortesía', 'Reserva prioritaria'] },
      { nombre: 'Black', minPuntos: 800, beneficios: ['Servicio VIP con descuento', 'Barbero preferido garantizado', 'Regalo de cumpleaños'] },
    ],
  },
  segmentos: {
    nuevoMaxVisitas: 1,
    frecuenteMinVisitas: 4,
    vipMinGasto: 220,
    inactivoDias: 45,
  },
};

export const SERVICIOS: Servicio[] = [
  {
    id: 's1',
    nombre: 'Corte Básico',
    descripcion: 'Corte clásico a máquina y tijera con perfilado y acabado limpio.',
    duracionMin: 50,
    precio: 25,
    activo: true,
    categoria: 'Corte',
    icono: 'content_cut',
    color: '#b08d57',
  },
  {
    id: 's2',
    nombre: 'Corte Premium',
    descripcion: 'Corte personalizado, lavado, peinado con producto y asesoría de estilo.',
    duracionMin: 60,
    precio: 30,
    activo: true,
    categoria: 'Corte',
    icono: 'auto_awesome',
    color: '#8a6f9e',
  },
  {
    id: 's3',
    nombre: 'Servicio VIP',
    descripcion: 'Experiencia completa: corte premium, barba, facial y ritual de toalla caliente.',
    duracionMin: 120,
    precio: 85,
    activo: true,
    categoria: 'Premium',
    icono: 'workspace_premium',
    color: '#c9a15b',
    precioConfigurable: true,
  },
  {
    id: 's4',
    nombre: 'Perfilado de Barba',
    descripcion: 'Diseño y perfilado de barba con navaja, aceites y bálsamo.',
    duracionMin: 30,
    precio: 18,
    activo: true,
    categoria: 'Barba',
    icono: 'face_retouching_natural',
    color: '#7c8a7a',
  },
  {
    id: 's5',
    nombre: 'Cejas y Detalles',
    descripcion: 'Perfilado de cejas y retoque de detalles del rostro.',
    duracionMin: 20,
    precio: 12,
    activo: true,
    categoria: 'Estética',
    icono: 'visibility',
    color: '#5f7f9e',
  },
  {
    id: 's6',
    nombre: 'Combo Bóveda',
    descripcion: 'Corte premium más perfilado de barba con acabado a navaja.',
    duracionMin: 90,
    precio: 45,
    activo: true,
    categoria: 'Combo',
    icono: 'spa',
    color: '#a86b6b',
  },
];

export const BARBEROS: Barbero[] = [
  {
    id: 'b1',
    nombre: 'Percy Palomino',
    email: 'percy@laboveda.demo',
    telefono: '+51 956 214 880',
    especialidades: ['Cortes clásicos', 'Barbería tradicional', 'Atención VIP'],
    serviciosIds: ['s1', 's2', 's3', 's4', 's6'],
    activo: true,
    disponible: true,
    comisionPct: 60,
    color: '#b08d57',
    fechaIngreso: '2019-03-01',
    rating: 4.9,
    esPropietario: true,
  },
  {
    id: 'b2',
    nombre: 'Carlos Huamaní',
    email: 'carlos@laboveda.demo',
    telefono: '+51 987 332 110',
    especialidades: ['Fades', 'Diseños', 'Cortes modernos'],
    serviciosIds: ['s1', 's2', 's5', 's6'],
    activo: true,
    disponible: true,
    comisionPct: 50,
    color: '#5f7f9e',
    fechaIngreso: '2021-06-15',
    rating: 4.7,
  },
  {
    id: 'b3',
    nombre: 'Miguel Saravia',
    email: 'miguel@laboveda.demo',
    telefono: '+51 912 884 556',
    especialidades: ['Barba', 'Rituales VIP', 'Estética masculina'],
    serviciosIds: ['s1', 's2', 's3', 's4', 's5'],
    activo: true,
    disponible: true,
    comisionPct: 50,
    color: '#7c8a7a',
    fechaIngreso: '2023-02-10',
    rating: 4.8,
  },
];

const NOMBRES_CLIENTES = [
  'Diego Ramírez', 'José Antonio León', 'Marco Fernández', 'Luis Quispe',
  'Andrés Salazar', 'Ricardo Paredes', 'Fernando Rojas', 'Jorge Mendoza',
  'Raúl Castilla', 'Bruno Aguilar', 'Renzo Vargas', 'Óscar Donayre',
  'Miguel Ángel Torres', 'Pablo Herrera', 'Cristian Flores', 'Iván Gutiérrez',
  'Sergio Cabrera', 'Nicolás Ríos', 'Emilio Zúñiga', 'Gonzalo Barrios',
];

export const CLIENTES: Cliente[] = NOMBRES_CLIENTES.map((nombre, i) => {
  const slug = nombre.toLowerCase().replace(/[^a-z ]/g, '').split(' ').slice(0, 2).join('.');
  return {
    id: `c${i + 1}`,
    nombre,
    email: `${slug}@demo.pe`,
    telefono: `+51 9${int(10, 99)} ${int(100, 999)} ${int(100, 999)}`,
    fechaRegistro: isoDate(sumarDias(new Date(), -int(20, 700))),
    notas: i % 4 === 0 ? 'Prefiere citas por la tarde.' : undefined,
    preferencias: i % 3 === 0 ? ['Corte a tijera', 'Sin productos con alcohol'] : ['Máquina y tijera'],
    avatarColor: AVATAR_COLORS[i % AVATAR_COLORS.length],
  };
});

export const USUARIOS: Usuario[] = [
  {
    id: 'u1',
    nombre: 'Percy Palomino',
    email: 'admin@laboveda.demo',
    rol: 'administrador',
    telefono: '+51 956 214 880',
    avatarColor: '#b08d57',
    barberoId: 'b1',
  },
  {
    id: 'u2',
    nombre: 'Carlos Huamaní',
    email: 'barbero@laboveda.demo',
    rol: 'barbero',
    telefono: '+51 987 332 110',
    avatarColor: '#5f7f9e',
    barberoId: 'b2',
  },
  {
    id: 'u3',
    nombre: 'Diego Ramírez',
    email: 'cliente@laboveda.demo',
    rol: 'cliente',
    telefono: '+51 955 120 340',
    avatarColor: '#8a6f9e',
    clienteId: 'c1',
  },
];

export const PRODUCTOS: Producto[] = [
  { id: 'p1', nombre: 'Pomada Mate Premium', sku: 'POM-MAT-01', categoria: 'Pomadas', precio: 38, costo: 18, stock: 14, stockMinimo: 5, activo: true, icono: 'inventory_2' },
  { id: 'p2', nombre: 'Cera Modeladora Fuerte', sku: 'CER-MOD-02', categoria: 'Pomadas', precio: 32, costo: 15, stock: 4, stockMinimo: 6, activo: true, icono: 'inventory_2' },
  { id: 'p3', nombre: 'Aceite para Barba', sku: 'ACE-BAR-03', categoria: 'Barba', precio: 45, costo: 22, stock: 9, stockMinimo: 4, activo: true, icono: 'spa' },
  { id: 'p4', nombre: 'Bálsamo para Barba', sku: 'BAL-BAR-04', categoria: 'Barba', precio: 42, costo: 20, stock: 2, stockMinimo: 5, activo: true, icono: 'spa' },
  { id: 'p5', nombre: 'Shampoo Sólido Cabello', sku: 'SHA-SOL-05', categoria: 'Cuidado', precio: 28, costo: 12, stock: 20, stockMinimo: 6, activo: true, icono: 'soap' },
  { id: 'p6', nombre: 'Loción After Shave', sku: 'LOC-AFT-06', categoria: 'Cuidado', precio: 36, costo: 16, stock: 11, stockMinimo: 4, activo: true, icono: 'water_drop' },
  { id: 'p7', nombre: 'Peine de Madera', sku: 'PEI-MAD-07', categoria: 'Accesorios', precio: 22, costo: 9, stock: 25, stockMinimo: 8, activo: true, icono: 'brush' },
  { id: 'p8', nombre: 'Kit Viaje Bóveda', sku: 'KIT-VIA-08', categoria: 'Kits', precio: 65, costo: 32, stock: 6, stockMinimo: 3, activo: true, icono: 'card_travel' },
];

export const RECOMPENSAS: Recompensa[] = [
  { id: 'r1', nombre: 'Corte de cortesía', descripcion: 'Un corte básico totalmente gratis para tu próxima visita.', costoPuntos: 200, icono: 'content_cut', activo: true },
  { id: 'r2', nombre: 'Perfilado de barba', descripcion: 'Perfilado de barba con navaja y aceite premium.', costoPuntos: 150, icono: 'face_retouching_natural', activo: true },
  { id: 'r3', nombre: 'Pomada Mate Premium', descripcion: 'Canjea una pomada mate de nuestra línea de productos.', costoPuntos: 300, icono: 'inventory_2', activo: true },
  { id: 'r4', nombre: 'Servicio VIP con 30% dscto.', descripcion: 'Vive la experiencia VIP completa con un descuento especial.', costoPuntos: 500, icono: 'workspace_premium', activo: true },
];

const HORAS = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'];
const METODOS: MetodoPago[] = ['Efectivo', 'Yape', 'Plin', 'Tarjeta'];
const SERVICIOS_ACTIVOS = SERVICIOS.filter((s) => s.activo);

interface Generado {
  citas: Cita[];
  atenciones: Atencion[];
  ventas: Venta[];
  pagos: Pago[];
  comisiones: Comision[];
  movimientosStock: MovimientoStock[];
  rewards: RewardMovimiento[];
}

function generarHistorial(): Generado {
  const citas: Cita[] = [];
  const atenciones: Atencion[] = [];
  const ventas: Venta[] = [];
  const pagos: Pago[] = [];
  const comisiones: Comision[] = [];
  const movimientosStock: MovimientoStock[] = [];
  const rewards: RewardMovimiento[] = [];
  let seq = 1;

  const base = new Date();

  for (let dia = -45; dia <= 0; dia++) {
    const fecha = isoDate(sumarDias(base, dia));
    const dow = sumarDias(base, dia).getDay();
    if (dow === 0) continue;
    const cantidad = dia === 0 ? int(3, 5) : int(3, 7);
    for (let k = 0; k < cantidad; k++) {
      const barbero = pick(BARBEROS);
      const servicio = pick(SERVICIOS_ACTIVOS.filter((s) => barbero.serviciosIds.includes(s.id)));
      const cliente = pick(CLIENTES);
      const hora = HORAS[int(0, HORAS.length - 1)];
      if (citas.some((c) => c.fecha === fecha && c.barberoId === barbero.id && c.hora === hora)) {
        continue;
      }
      const citaId = `cita${seq}`;
      const completada = dia < 0 || rng() > 0.5;
      const cita: Cita = {
        id: citaId,
        clienteId: cliente.id,
        barberoId: barbero.id,
        servicioId: servicio.id,
        fecha,
        hora,
        duracionMin: servicio.duracionMin,
        precio: servicio.precio,
        estado: completada ? 'completada' : pick(['confirmada', 'pendiente']),
        canal: 'reserva',
        creadaEn: `${fecha}T${hora}:00`,
      };

      if (completada) {
        const metodo = pick(METODOS);
        const productos: Atencion['productos'] = [];
        if (rng() > 0.72) {
          const prod = pick(PRODUCTOS.slice(0, 7));
          const cant = 1;
          productos.push({
            productoId: prod.id,
            nombre: prod.nombre,
            cantidad: cant,
            precioUnit: prod.precio,
            costoUnit: prod.costo,
          });
        }
        const importeProductos = productos.reduce((a, p) => a + p.precioUnit * p.cantidad, 0);
        const importeTotal = servicio.precio + importeProductos;
        const comisionPct = barbero.comisionPct;
        const atencionId = `aten${seq}`;
        const ventaId = `ven${seq}`;
        const inicio = `${fecha}T${hora}:00`;
        const finDate = new Date(`${fecha}T${hora}:00`);
        finDate.setMinutes(finDate.getMinutes() + servicio.duracionMin);
        const fin = finDate.toISOString();
        const atencion: Atencion = {
          id: atencionId,
          citaId,
          clienteId: cliente.id,
          clienteNombre: cliente.nombre,
          barberoId: barbero.id,
          servicioId: servicio.id,
          servicioNombre: servicio.nombre,
          productos,
          importeServicio: servicio.precio,
          importeProductos,
          importeTotal,
          comisionPct,
          comisionMonto: +(importeTotal * (comisionPct / 100)).toFixed(2),
          inicio,
          fin,
          canal: 'reserva',
          metodoPago: metodo,
          notas: rng() > 0.8 ? 'Cliente satisfecho con el acabado.' : undefined,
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
          fecha: fin,
          clienteId: cliente.id,
          clienteNombre: cliente.nombre,
          barberoId: barbero.id,
          barberoNombre: barbero.nombre,
          items,
          total: importeTotal,
          metodoPago: metodo,
          tipo: productos.length ? 'mixto' : 'servicio',
          origen: 'cita',
          citaId,
        };
        const comision: Comision = {
          id: `com${seq}`,
          barberoId: barbero.id,
          atencionId,
          ventaId,
          base: importeTotal,
          pct: comisionPct,
          monto: atencion.comisionMonto,
          fecha: fin,
          estado: dia < -7 ? 'liquidada' : 'pendiente',
        };
        const pago: Pago = {
          id: `pag${seq}`,
          ventaId,
          metodo,
          monto: importeTotal,
          fecha: fin,
        };
        const factor = importeTotal >= CONFIG.rewards.consumoDobleDesde ? 2 : 1;
        const puntos = Math.round(importeTotal * CONFIG.rewards.puntosPorSol * factor);
        rewards.push({
          id: `rw${seq}`,
          clienteId: cliente.id,
          tipo: 'acumulacion',
          puntos,
          descripcion: `Consumo en ${servicio.nombre} (${metodo})`,
          fecha: fin,
          ventaId,
        });
        for (const p of productos) {
          movimientosStock.push({
            id: `mov${seq}-${p.productoId}`,
            productoId: p.productoId,
            tipo: 'salida',
            cantidad: p.cantidad,
            motivo: `Venta ${ventaId}`,
            fecha: fin,
          });
        }
        atenciones.push(atencion);
        ventas.push(venta);
        comisiones.push(comision);
        pagos.push(pago);
        cita.estado = 'completada';
        cita.ventaId = ventaId;
      }
      citas.push(cita);
      seq++;
    }
  }

  // Ventas de productos en mostrador (sin atención)
  for (let dia = -30; dia <= 0; dia += 2) {
    const fecha = isoDate(sumarDias(base, dia));
    const ventasDia = int(0, 2);
    for (let k = 0; k < ventasDia; k++) {
      const prod = pick(PRODUCTOS);
      const cliente = pick(CLIENTES);
      const cant = int(1, 2);
      const metodo = pick(METODOS);
      const id = `vprod${dia}-${k}`;
      const venta: Venta = {
        id,
        fecha: `${fecha}T${12 + int(0, 7)}:${int(10, 55)}:00`,
        clienteId: cliente.id,
        clienteNombre: cliente.nombre,
        barberoNombre: 'Venta de mostrador',
        items: [
          {
            tipo: 'producto',
            refId: prod.id,
            nombre: prod.nombre,
            cantidad: cant,
            precioUnit: prod.precio,
            subtotal: prod.precio * cant,
          },
        ],
        total: prod.precio * cant,
        metodoPago: metodo,
        tipo: 'producto',
        origen: 'mostrador',
      };
      ventas.push(venta);
      pagos.push({ id: `pag${id}`, ventaId: id, metodo, monto: venta.total, fecha: venta.fecha });
      movimientosStock.push({
        id: `mov-${id}`,
        productoId: prod.id,
        tipo: 'salida',
        cantidad: cant,
        motivo: `Venta ${id}`,
        fecha: venta.fecha,
      });
      rewards.push({
        id: `rw-${id}`,
        clienteId: cliente.id,
        tipo: 'acumulacion',
        puntos: Math.round(venta.total * CONFIG.rewards.puntosPorSol),
        descripcion: `Compra de producto: ${prod.nombre}`,
        fecha: venta.fecha,
        ventaId: id,
      });
    }
  }

  // Citas futuras (+1 a +9 días)
  for (let dia = 1; dia <= 9; dia++) {
    const fecha = isoDate(sumarDias(base, dia));
    const dow = sumarDias(base, dia).getDay();
    if (dow === 0) continue;
    const cantidad = int(2, 5);
    for (let k = 0; k < cantidad; k++) {
      const barbero = pick(BARBEROS);
      const servicio = pick(SERVICIOS_ACTIVOS.filter((s) => barbero.serviciosIds.includes(s.id)));
      const cliente = pick(CLIENTES);
      const hora = HORAS[int(0, HORAS.length - 1)];
      if (citas.some((c) => c.fecha === fecha && c.barberoId === barbero.id && c.hora === hora)) continue;
      citas.push({
        id: `citaF${seq}`,
        clienteId: cliente.id,
        barberoId: barbero.id,
        servicioId: servicio.id,
        fecha,
        hora,
        duracionMin: servicio.duracionMin,
        precio: servicio.precio,
        estado: rng() > 0.45 ? 'confirmada' : 'pendiente',
        canal: 'reserva',
        creadaEn: `${isoDate(sumarDias(base, dia - 2))}T10:00:00`,
      });
      seq++;
    }
  }

  // Canjes de recompensas
  const canjes = [
    { clienteId: 'c1', recompensa: RECOMPENSAS[1] },
    { clienteId: 'c3', recompensa: RECOMPENSAS[0] },
    { clienteId: 'c7', recompensa: RECOMPENSAS[2] },
  ];
  canjes.forEach((canje, i) => {
    rewards.push({
      id: `canje${i}`,
      clienteId: canje.clienteId,
      tipo: 'canje',
      puntos: -canje.recompensa.costoPuntos,
      descripcion: `Canje: ${canje.recompensa.nombre}`,
      fecha: `${isoDate(sumarDias(base, -int(2, 30)))}T16:00:00`,
    });
  });

  // Entradas de stock iniciales
  PRODUCTOS.forEach((p, i) => {
    movimientosStock.push({
      id: `entrada${i}`,
      productoId: p.id,
      tipo: 'entrada',
      cantidad: p.stock + 10,
      motivo: 'Compra de reposición inicial',
      fecha: `${isoDate(sumarDias(base, -40))}T09:00:00`,
    });
  });

  return { citas, atenciones, ventas, pagos, comisiones, movimientosStock, rewards };
}

const historial = generarHistorial();

export const CITAS: Cita[] = historial.citas;
export const ATENCIONES: Atencion[] = historial.atenciones;
export const VENTAS: Venta[] = historial.ventas;
export const PAGOS: Pago[] = historial.pagos;
export const COMISIONES: Comision[] = historial.comisiones;
export const MOVIMIENTOS_STOCK: MovimientoStock[] = historial.movimientosStock;
export const REWARDS: RewardMovimiento[] = historial.rewards;

export const NOTIFICACIONES: Notificacion[] = [
  {
    id: 'n1',
    para: 'cliente',
    titulo: 'Reserva confirmada',
    mensaje: 'Tu próxima cita en La Bóveda fue confirmada. Te esperamos.',
    fecha: `${hoy()}T08:30:00`,
    leida: false,
    tipo: 'exito',
  },
  {
    id: 'n2',
    para: 'cliente',
    titulo: '¡Ganaste puntos Bóveda Rewards!',
    mensaje: 'Tu último consumo sumó puntos a tu cuenta. Revisa tus recompensas disponibles.',
    fecha: `${isoDate(sumarDias(new Date(), -1))}T18:10:00`,
    leida: false,
    tipo: 'info',
  },
  {
    id: 'n3',
    para: 'barbero',
    titulo: 'Nueva cita asignada',
    mensaje: 'Se agregó una nueva reserva a tu agenda de hoy.',
    fecha: `${hoy()}T07:45:00`,
    leida: false,
    tipo: 'info',
  },
  {
    id: 'n4',
    para: 'administrador',
    titulo: 'Alerta de inventario bajo',
    mensaje: 'Hay productos por debajo del stock mínimo. Revisa el módulo de inventario.',
    fecha: `${hoy()}T07:00:00`,
    leida: false,
    tipo: 'alerta',
  },
  {
    id: 'n5',
    para: 'administrador',
    titulo: 'Comisiones pendientes',
    mensaje: 'Existen comisiones pendientes de liquidación de la semana.',
    fecha: `${isoDate(sumarDias(new Date(), -1))}T20:00:00`,
    leida: true,
    tipo: 'info',
  },
];

export const CAMPANAS: Campana[] = [
  {
    id: 'cp1',
    nombre: 'Reactiva tus clientes',
    segmento: 'Inactivos',
    mensaje: 'Hace tiempo no te vemos. Reserva esta semana y recibe un 15% de descuento.',
    fecha: `${isoDate(sumarDias(new Date(), -8))}T10:00:00`,
    destinatarios: 4,
    estado: 'enviada',
  },
  {
    id: 'cp2',
    nombre: 'Beneficio VIP',
    segmento: 'VIP',
    mensaje: 'Como cliente VIP accede a un ritual de barba de cortesía este mes.',
    fecha: `${isoDate(sumarDias(new Date(), 2))}T09:00:00`,
    destinatarios: 3,
    estado: 'programada',
  },
  {
    id: 'cp3',
    nombre: 'Bienvenida Bóveda',
    segmento: 'Nuevos',
    mensaje: 'Bienvenido al club. Tu primera visita suma puntos dobles.',
    fecha: `${isoDate(sumarDias(new Date(), -20))}T11:30:00`,
    destinatarios: 5,
    estado: 'enviada',
  },
];
