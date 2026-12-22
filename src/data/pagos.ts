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
  /** Desglose de comisiones de la orden: lo que cobra la empresa y lo que va a comisionistas */
  comision: { empresa: number; comisionistas: number };
  pagos: Pago[];
}

/** Comisión total de la orden = empresa + comisionistas (el "Total" del desglose de la orden) */
export const comisionTotal = (o: OrdenPago) => o.comision.empresa + o.comision.comisionistas;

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
// 00.00.06 trae el desglose real (empresa $290.17 + comisionistas $180); el de las demás,
// cómo se reparte cada una en pagos, y las órdenes 10.00.27 y 10.00.22, son de ejemplo.
export const ordenesEjemplo: OrdenPago[] = [
  {
    orden: '00.00.06',
    ejecutivo: 'Emilio Paredes',
    grupo: 'GRUPO MTY',
    cliente: 'A . C PLUMA NORESTE',
    fecha: '2026-12-17',
    comision: { empresa: 290.17, comisionistas: 180 },
    pagos: [
      { id: '00.00.06-1', beneficiario: 'A . C PLUMA NORESTE', banco: 'BBVA', cuenta: '012580507386943054', concepto: 'Retorno al cliente', monto: 5000, estado: 'pendiente' },
      { id: '00.00.06-2', beneficiario: 'PROVEEDORA INDUSTRIAL DEL NORTE', banco: 'Santander', cuenta: '014580499325198714', concepto: 'Pago a proveedor', monto: 3709.83, estado: 'pendiente' },
    ],
  },
  {
    orden: '12.12.12',
    ejecutivo: 'Emilio Paredes',
    grupo: 'GRUPO MTY',
    cliente: 'sistemasprueba1111111',
    fecha: '2026-11-10',
    comision: { empresa: 3263.79, comisionistas: 1500 },
    pagos: [{ id: '12.12.12-1', beneficiario: 'sistemasprueba1111111', banco: 'Banorte', cuenta: '072580737935326023', concepto: 'Retorno al cliente', monto: 85236.21, estado: 'pendiente' }],
  },
  {
    orden: '10.00.27',
    ejecutivo: 'Valentina Ortega',
    grupo: 'GRUPO NORTE',
    cliente: 'INMOBILIARIA CUATRO VIENTOS',
    fecha: '2026-10-23',
    comision: { empresa: 1396.55, comisionistas: 900 },
    pagos: [
      { id: '10.00.27-1', beneficiario: 'INMOBILIARIA CUATRO VIENTOS', banco: 'BBVA', cuenta: '012580621004385883', concepto: 'Retorno al cliente', monto: 30000, estado: 'pagado', comprobante: 'spei-10.00.27-1.pdf', fechaPago: '2026-10-24T12:40:00', pagadoPor: 'Valentina Ortega' },
      { id: '10.00.27-2', beneficiario: 'CONSTRUCTORA LAS PALMAS', banco: 'Banamex', cuenta: '002580539782950166', concepto: 'Pago a proveedor', monto: 25117.24, estado: 'pendiente' },
    ],
  },
  {
    orden: '10.00.22',
    ejecutivo: 'Leonel Operación',
    grupo: 'GRUPO MTY',
    cliente: 'ASEGURADORA ALBA, S.A. DE C.V.',
    fecha: '2026-10-21',
    comision: { empresa: 1939.66, comisionistas: 0 },
    pagos: [
      { id: '10.00.22-1', beneficiario: 'ASEGURADORA ALBA, S.A. DE C.V.', banco: 'Santander', cuenta: '014580754615642822', concepto: 'Retorno al cliente', monto: 46551.72, estado: 'pagado', comprobante: 'spei-10.00.22-1.pdf', fechaPago: '2026-10-22T10:15:00', pagadoPor: 'Valentina Ortega' },
    ],
  },
];
