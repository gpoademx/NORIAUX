/**
 * Tesorería · Órdenes por pagar (en NORIA la pantalla se llamaba solo "Tesorería").
 * Órdenes de compra con pagos que tesorería todavía tiene que hacer.
 * Cada pago se registra con su comprobante; cuando todos están pagados la orden queda pagada.
 */

export type EstadoPago = 'pendiente' | 'pagado';
export type EstadoOrdenPago = 'pendiente' | 'parcial' | 'pagada';

export interface Pago {
  id: string;
  beneficiario: string;
  banco: string;
  cuenta: string;
  concepto: string;
  monto: number;
  estado: EstadoPago;
  comprobante?: string;
  /** ISO con hora */
  fechaPago?: string;
  pagadoPor?: string;
}

export interface OrdenPago {
  orden: string;
  ejecutivo: string;
  grupo: string;
  cliente: string;
  /** ISO */
  fecha: string;
  comision: { monto: number; tipo: 'Total' | 'Parcial' };
  pagos: Pago[];
}

const suma = (ps: Pago[]) => ps.reduce((a, p) => a + p.monto, 0);
export const totalPagos = (o: OrdenPago) => suma(o.pagos);
export const pagado = (o: OrdenPago) => suma(o.pagos.filter((p) => p.estado === 'pagado'));
export const porPagar = (o: OrdenPago) => suma(o.pagos.filter((p) => p.estado === 'pendiente'));
export const pagosPendientes = (o: OrdenPago) => o.pagos.filter((p) => p.estado === 'pendiente').length;

export function estadoOrden(o: OrdenPago): EstadoOrdenPago {
  const n = pagosPendientes(o);
  if (!n) return 'pagada';
  return n < o.pagos.length ? 'parcial' : 'pendiente';
}

export const estadosOrden: Record<EstadoOrdenPago, { nombre: string; plural: string; chip: string; punto: string }> = {
  pendiente: { nombre: 'Por pagar', plural: 'Por pagar', chip: 'bg-warn/10 text-warn-fg', punto: 'text-warn' },
  parcial: { nombre: 'Pago parcial', plural: 'Parciales', chip: 'bg-sky/10 text-sky-fg', punto: 'text-sky' },
  pagada: { nombre: 'Pagada', plural: 'Pagadas', chip: 'bg-ok/10 text-ok-fg', punto: 'text-ok' },
};

// ---------- Datos de ejemplo ----------
// 00.00.06 y 12.12.12 son las de NORIA (monto pendiente y comisión iguales);
// cómo se reparte cada una en pagos, y las órdenes 10.00.27 y 10.00.22, son de ejemplo.
export const ordenesEjemplo: OrdenPago[] = [
  {
    orden: '00.00.06',
    ejecutivo: 'Cesar Toro',
    grupo: 'GRUPO MTY',
    cliente: 'A . C POLLO NORESTE',
    fecha: '2026-12-17',
    comision: { monto: 470.17, tipo: 'Total' },
    pagos: [
      { id: '00.00.06-1', beneficiario: 'A . C POLLO NORESTE', banco: 'BBVA', cuenta: '012580001234567891', concepto: 'Retorno al cliente', monto: 5000, estado: 'pendiente' },
      { id: '00.00.06-2', beneficiario: 'PROVEEDORA INDUSTRIAL DEL NORTE', banco: 'Santander', cuenta: '014580605512345678', concepto: 'Pago a proveedor', monto: 3709.83, estado: 'pendiente' },
    ],
  },
  {
    orden: '12.12.12',
    ejecutivo: 'Cesar Toro',
    grupo: 'GRUPO MTY',
    cliente: 'sistemasprueba1111111',
    fecha: '2026-11-10',
    comision: { monto: 4763.79, tipo: 'Total' },
    pagos: [{ id: '12.12.12-1', beneficiario: 'sistemasprueba1111111', banco: 'Banorte', cuenta: '072580012345678901', concepto: 'Retorno al cliente', monto: 85236.21, estado: 'pendiente' }],
  },
  {
    orden: '10.00.27',
    ejecutivo: 'Paola Felix',
    grupo: 'GRUPO NORTE',
    cliente: 'INMOBILIARIA TRES ISLAS',
    fecha: '2026-10-23',
    comision: { monto: 2296.55, tipo: 'Total' },
    pagos: [
      { id: '10.00.27-1', beneficiario: 'INMOBILIARIA TRES ISLAS', banco: 'BBVA', cuenta: '012580009876543210', concepto: 'Retorno al cliente', monto: 30000, estado: 'pagado', comprobante: 'spei-10.00.27-1.pdf', fechaPago: '2026-10-24T12:40:00', pagadoPor: 'Paola Felix' },
      { id: '10.00.27-2', beneficiario: 'CONSTRUCTORA LAS PALMAS', banco: 'Banamex', cuenta: '002580700112233445', concepto: 'Pago a proveedor', monto: 25117.24, estado: 'pendiente' },
    ],
  },
  {
    orden: '10.00.22',
    ejecutivo: 'Frank Operación',
    grupo: 'GRUPO MTY',
    cliente: 'ABA SEGUROS, S.A. DE C.V.',
    fecha: '2026-10-21',
    comision: { monto: 1939.66, tipo: 'Total' },
    pagos: [
      { id: '10.00.22-1', beneficiario: 'ABA SEGUROS, S.A. DE C.V.', banco: 'Santander', cuenta: '014580605598765432', concepto: 'Retorno al cliente', monto: 46551.72, estado: 'pagado', comprobante: 'spei-10.00.22-1.pdf', fechaPago: '2026-10-22T10:15:00', pagadoPor: 'Paola Felix' },
    ],
  },
];
