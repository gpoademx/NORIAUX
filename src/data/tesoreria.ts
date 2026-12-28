/**
 * Tesorería · Efectivos en proceso.
 * Efectivo comprometido, aprobado para uso y entregado operativamente.
 *
 * Dos tipos:
 * - Entrega a cliente: efectivo que sale de una cuenta (fuente) para entregarse a un cliente.
 *   Cada solicitud ("uso") se aprueba, se carga el comprobante de entrega y el coordinador da el VoBo para cerrarla.
 * - Manual: efectivo que se registra a mano en un destino (p. ej. el resguardo de un sindicato).
 *   Las solicitudes reservan parte de él; lo que no está reservado queda "disponible para solicitar".
 */

export type TipoEfectivo = 'entrega' | 'manual';
export type EstadoEfectivo = 'pendiente' | 'parcial' | 'completado';
/** Aprobado para uso → comprobante cargado (espera VoBo) → entregado y cerrado */
export type EstadoUso = 'aprobado' | 'comprobante' | 'cerrado';

export interface Uso {
  id: string;
  /** Orden de compra de la que sale la solicitud */
  orden: string;
  cliente: string;
  solicito: string;
  /** ISO */
  fecha: string;
  monto: number;
  nota?: string;
  estado: EstadoUso;
  comprobante?: string;
  /** Auditoría: cuándo y quién cargó el comprobante / dio el VoBo (ISO con hora) */
  comprobanteFecha?: string;
  comprobantePor?: string;
  cierreFecha?: string;
  cierrePor?: string;
}

/**
 * De dónde se obtiene el efectivo de una entrega a cliente. Define el paso 3 de la línea de tiempo.
 * El efectivo manual siempre se bancariza (se deposita al banco).
 */
export type OrigenEfectivo = 'proveedor' | 'bancarizacion' | 'caja';

export const origenes: Record<OrigenEfectivo, { nombre: string; paso: string; hecho: string; vacio: string; verbo: string }> = {
  proveedor: { nombre: 'Proveedor', paso: 'Entrega del proveedor', hecho: 'Proveedor entregó el efectivo', vacio: 'El proveedor aún no entrega el efectivo.', verbo: 'recibido' },
  bancarizacion: { nombre: 'Bancarizado', paso: 'Aprobación para bancarización', hecho: 'Bancarización aprobada', vacio: 'No hay una bancarización registrada.', verbo: 'depositado' },
  caja: { nombre: 'Caja chica', paso: 'Salida de caja chica', hecho: 'Salida de caja chica aprobada', vacio: 'Aún no se aprueba la salida de caja chica.', verbo: 'tomado de caja chica' },
};

/** Movimiento del paso 3: depósito aprobado, efectivo recibido del proveedor o salida de caja chica */
export interface Bancarizacion {
  fecha: string;
  monto: number;
  por?: string;
}

export interface Efectivo {
  id: string;
  tipo: TipoEfectivo;
  cliente: string;
  moneda: 'MXN' | 'USD';
  /** ISO */
  fechaEntrega: string;
  lugar: string;
  /** Entrega: monto a entregar. Manual: monto original registrado. */
  monto: number;
  /** De dónde sale el efectivo (entrega a cliente). Caja chica no trae cuenta; proveedor trae su nombre. */
  fuente?: { origen: OrigenEfectivo; empresa: string; cuenta?: string; proveedor?: string };
  /** A dónde entra el efectivo (manual) */
  destino?: { tipo: string; nombre: string; concepto: string; banco: string; cuenta: string };
  /** Manual: cuánto ya se depositó al banco */
  bancarizado?: number;
  /** Manual: cuentas a las que se puede dispersar */
  cuentas?: number;
  /** Comprobante de entrega (obligatorio al registrar un efectivo nuevo, en NORIA "Nuevo Efectivo") */
  comprobante?: { nombre: string; fecha: string; por: string };
  /** Auditoría del registro. Los datos históricos pueden no traer responsable. */
  registro?: { fecha: string; por?: string };
  /** Movimientos del paso 3 (ver OrigenEfectivo) */
  bancarizaciones?: Bancarizacion[];
  usos: Uso[];
}

// ---------- Cálculos ----------
const suma = (us: Uso[]) => us.reduce((a, u) => a + u.monto, 0);
export const usosActivos = (e: Efectivo) => e.usos.filter((u) => u.estado !== 'cerrado');
/** Entregado y cerrado (con VoBo) */
export const entregado = (e: Efectivo) => suma(e.usos.filter((u) => u.estado === 'cerrado'));
/** Manual: lo apartado por solicitudes que aún no se cierran */
export const reservado = (e: Efectivo) => suma(usosActivos(e));
export const pendiente = (e: Efectivo) => Math.max(0, e.monto - entregado(e));
/** Manual: lo que todavía se puede solicitar */
export const disponible = (e: Efectivo) => Math.max(0, e.monto - reservado(e) - entregado(e));
export const origenDe = (e: Efectivo): OrigenEfectivo => (e.tipo === 'manual' ? 'bancarizacion' : (e.fuente?.origen ?? 'bancarizacion'));
export const porBancarizar = (e: Efectivo) => Math.max(0, e.monto - (e.bancarizado ?? 0));
export const avance = (e: Efectivo) => (e.monto ? Math.min(1, entregado(e) / e.monto) : 0);

export function estadoDe(e: Efectivo): EstadoEfectivo {
  const ent = entregado(e);
  if (ent >= e.monto - 0.005) return 'completado';
  if (ent > 0) return 'parcial';
  return 'pendiente';
}

export const estados: Record<EstadoEfectivo, { nombre: string; plural: string; chip: string; punto: string }> = {
  pendiente: { nombre: 'Pendiente', plural: 'Pendientes', chip: 'bg-warn/10 text-warn-fg', punto: 'text-warn' },
  parcial: { nombre: 'Parcial', plural: 'Parciales', chip: 'bg-sky/10 text-sky-fg', punto: 'text-sky' },
  completado: { nombre: 'Completado', plural: 'Completados', chip: 'bg-ok/10 text-ok-fg', punto: 'text-ok' },
};

export const tipos: Record<TipoEfectivo, { nombre: string; texto: string; fondo: string }> = {
  entrega: { nombre: 'Entrega a cliente', texto: 'text-s-caja', fondo: 'bg-s-caja/12' },
  manual: { nombre: 'Manual', texto: 'text-violet-fg', fondo: 'bg-violet-line/20' },
};

export const estadosUso: Record<EstadoUso, { nombre: string; chip: string }> = {
  aprobado: { nombre: 'Aprobado para uso', chip: 'bg-brand/12 text-brand-soft' },
  comprobante: { nombre: 'Espera VoBo', chip: 'bg-violet-line/20 text-violet-fg' },
  cerrado: { nombre: 'Entregado', chip: 'bg-ok/10 text-ok-fg' },
};

// ---------- Datos de ejemplo (los de NORIA) ----------
const fuenteSindicato = { origen: 'bancarizacion' as const, empresa: 'SINDICATO 4932', cuenta: 'BANORTE · 072580919608077731' };
const entrega = (id: string, cliente: string, monto: number, fecha: string, orden: string, solicito = 'Emilio Paredes'): Efectivo => ({
  id,
  tipo: 'entrega',
  cliente,
  moneda: 'MXN',
  fechaEntrega: fecha,
  lugar: 'Pendiente de entrega al cliente',
  monto,
  fuente: fuenteSindicato,
  registro: { fecha: `${fecha}T11:34:00` },
  usos: [{ id: `${id}-1`, orden, cliente, solicito, fecha: `${fecha}T11:34:00`, monto, nota: 'Por entregar al cliente.', estado: 'aprobado' }],
});

export const efectivosEjemplo: Efectivo[] = [
  entrega('EFE-0108', 'MARIA ELENA CASTRO DUARTE', 32887.93, '2026-10-27', '10.00.30'),
  entrega('EFE-0107', 'INMOBILIARIA CUATRO VIENTOS', 57413.79, '2026-10-23', '10.00.27'),
  entrega('EFE-0106', 'RESOLUTIVA', 956.9, '2026-10-22', '10.00.25', 'Leonel Operación'),
  entrega('EFE-0105', 'AC PLUMA ALIMENTOS', 28706.9, '2026-10-22', '10.00.24'),
  entrega('EFE-0104', 'ASEGURADORA ALBA, S.A. DE C.V.', 48491.38, '2026-10-21', '10.00.22', 'Valentina Ortega'),
  {
    ...entrega('EFE-0103', 'sistemasprueba1111111', 7655.17, '2026-10-13', '10.00.18', 'Leonel Operación'),
    usos: [{ id: 'EFE-0103-1', orden: '10.00.18', cliente: 'sistemasprueba1111111', solicito: 'Leonel Operación', fecha: '2026-10-13', monto: 7655.17, estado: 'cerrado', comprobante: 'entrega-10.00.18.pdf', comprobanteFecha: '2026-10-14T16:05:00', comprobantePor: 'Leonel Operación', cierreFecha: '2026-10-15T09:20:00', cierrePor: 'Valentina Ortega' }],
  },
  {
    id: 'EFE-0102',
    tipo: 'manual',
    cliente: 'VEINTIOCHO PLUS',
    moneda: 'MXN',
    fechaEntrega: '2026-10-13',
    lugar: 'Muro',
    monto: 10000,
    destino: { tipo: 'Sindicato', nombre: 'SINDICATO 4932', concepto: 'RESGUARDO SALDO CLIENTES', banco: 'Banorte', cuenta: '****4932' },
    bancarizado: 0,
    cuentas: 1,
    registro: { fecha: '2026-10-13T10:12:00', por: 'Emilio Paredes' },
    usos: [{ id: 'EFE-0102-1', orden: '10.00.17', cliente: 'VEINTIOCHO PLUS', solicito: 'Emilio Paredes', fecha: '2026-10-14', monto: 9331.9, estado: 'aprobado' }],
  },
  {
    id: 'EFE-0101',
    tipo: 'manual',
    cliente: 'QUINCE LEGAL',
    moneda: 'MXN',
    fechaEntrega: '2026-10-09',
    lugar: 'Oficina Monterrey',
    monto: 600000,
    destino: { tipo: 'Sindicato', nombre: 'SINDICATO 0232', concepto: 'RESGUARDO SALDO CLIENTES', banco: 'BBVA', cuenta: '****0232' },
    bancarizado: 250000,
    cuentas: 6,
    registro: { fecha: '2026-10-09T09:41:00', por: 'Valentina Ortega' },
    bancarizaciones: [
      { fecha: '2026-10-11T13:10:00', monto: 150000, por: 'Valentina Ortega' },
      { fecha: '2026-10-20T12:02:00', monto: 100000 },
    ],
    usos: [
      { id: 'EFE-0101-1', orden: '10.00.09', cliente: 'QUINCE LEGAL', solicito: 'Valentina Ortega', fecha: '2026-10-10', monto: 20000, estado: 'cerrado', comprobante: 'entrega-10.00.09.pdf', comprobanteFecha: '2026-10-11T17:30:00', comprobantePor: 'Valentina Ortega', cierreFecha: '2026-10-12T10:00:00', cierrePor: 'Valentina Ortega' },
      { id: 'EFE-0101-2', orden: '10.00.11', cliente: 'QUINCE LEGAL', solicito: 'Emilio Paredes', fecha: '2026-10-12', monto: 12500, estado: 'comprobante', comprobante: 'entrega-10.00.11.jpg', comprobanteFecha: '2026-10-13T15:48:00', comprobantePor: 'Emilio Paredes' },
      { id: 'EFE-0101-3', orden: '10.00.12', cliente: 'QUINCE LEGAL', solicito: 'Emilio Paredes', fecha: '2026-10-15', monto: 8663.79, estado: 'aprobado' },
      { id: 'EFE-0101-4', orden: '10.00.14', cliente: 'QUINCE LEGAL', solicito: 'Leonel Operación', fecha: '2026-10-18', monto: 9000, estado: 'aprobado' },
      { id: 'EFE-0101-5', orden: '10.00.15', cliente: 'QUINCE LEGAL', solicito: 'Valentina Ortega', fecha: '2026-10-21', monto: 6000, estado: 'aprobado' },
      { id: 'EFE-0101-6', orden: '10.00.19', cliente: 'QUINCE LEGAL', solicito: 'Emilio Paredes', fecha: '2026-10-24', monto: 7000, estado: 'aprobado' },
      { id: 'EFE-0101-7', orden: '10.00.20', cliente: 'QUINCE LEGAL', solicito: 'Leonel Operación', fecha: '2026-10-26', monto: 5000, estado: 'aprobado' },
    ],
  },
];

export const mxn = (n: number) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(n);
/** Monto con su moneda cuando no son pesos: "$1,000.00 USD" */
export const conMoneda = (n: number, moneda: string) => `${mxn(n)}${moneda === 'MXN' ? '' : ` ${moneda}`}`;
/** Suma sin mezclar monedas: "$1,000.00" o "$1,000.00 + $50.00 USD" */
export function sumaPorMoneda<T extends { moneda: string }>(lista: T[], monto: (x: T) => number) {
  const total = new Map<string, number>();
  for (const x of lista) total.set(x.moneda, (total.get(x.moneda) ?? 0) + monto(x));
  const otras = [...total].filter(([m, n]) => m !== 'MXN' && n);
  const pesos = total.get('MXN') ?? 0;
  return [...(pesos || !otras.length ? [mxn(pesos)] : []), ...otras.map(([m, n]) => conMoneda(n, m))].join(' + ');
}
const aFecha = (iso: string) => new Date(iso.includes('T') ? iso : `${iso}T12:00:00`);
export const fechaCorta = (iso: string) =>
  aFecha(iso).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', '');
/** "27 oct 2026, 11:34 a.m." si trae hora; si no, solo la fecha */
export const fechaHora = (iso: string) =>
  iso.includes('T')
    ? `${fechaCorta(iso)}, ${aFecha(iso).toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' })}`
    : fechaCorta(iso);
