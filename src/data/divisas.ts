/**
 * Tesorería · Divisas.
 * Solicitudes que se crean al guardar una orden con estrategia Divisas y un recorrido habilitado.
 * Cada solicitud guarda su cotización, el recorrido del dinero (operaciones bancarias que tesorería
 * confirma con su comprobante) y el historial de pagos y devoluciones.
 */

export type Moneda = 'MXN' | 'USD' | 'EUR';
export type EstadoDivisa = 'confirmar' | 'proceso' | 'confirmada';

export interface Operacion {
  id: string;
  de: string;
  a: string;
  banco: string;
  cuenta: string;
  monto: number;
  moneda: Moneda;
  confirmada: boolean;
  comprobante?: string;
  /** ISO con hora */
  fecha?: string;
  por?: string;
}

export interface Movimiento {
  tipo: 'pago' | 'devolucion';
  fecha: string;
  monto: number;
  moneda: Moneda;
  nota: string;
  por?: string;
}

export interface SolicitudDivisa {
  id: string;
  orden: string;
  cliente: string;
  ejecutivo: string;
  /** ISO */
  fecha: string;
  /** Compra: el cliente da pesos y recibe divisa. Venta: da divisa y recibe pesos. */
  operacion: 'compra' | 'venta';
  divisa: Exclude<Moneda, 'MXN'>;
  /** Monto en la divisa */
  monto: number;
  tipoCambio: number;
  cotizadaEl: string;
  recorrido: Operacion[];
  movimientos: Movimiento[];
}

export const pesos = (s: SolicitudDivisa) => Math.round(s.monto * s.tipoCambio * 100) / 100;
export const confirmadas = (s: SolicitudDivisa) => s.recorrido.filter((o) => o.confirmada).length;
export const porConfirmar = (s: SolicitudDivisa) => s.recorrido.length - confirmadas(s);

export function estadoDivisa(s: SolicitudDivisa): EstadoDivisa {
  const n = confirmadas(s);
  if (n === s.recorrido.length) return 'confirmada';
  return n ? 'proceso' : 'confirmar';
}

export const estadosDivisa: Record<EstadoDivisa, { nombre: string; plural: string; chip: string; punto: string }> = {
  confirmar: { nombre: 'Por confirmar', plural: 'Por confirmar', chip: 'bg-warn/10 text-warn-fg', punto: 'text-warn' },
  proceso: { nombre: 'En proceso', plural: 'En proceso', chip: 'bg-sky/10 text-sky-fg', punto: 'text-sky' },
  confirmada: { nombre: 'Confirmada', plural: 'Confirmadas', chip: 'bg-ok/10 text-ok-fg', punto: 'text-ok' },
};

export const dinero = (n: number, m: Moneda) =>
  `${new Intl.NumberFormat('es-MX', { style: 'currency', currency: m, currencyDisplay: 'narrowSymbol' }).format(n)} ${m}`;

// ---------- Datos de ejemplo (en NORIA no había solicitudes; todo esto es inventado) ----------
const op = (id: string, de: string, a: string, banco: string, cuenta: string, monto: number, moneda: Moneda, extra: Partial<Operacion> = {}): Operacion => ({
  id,
  de,
  a,
  banco,
  cuenta,
  monto,
  moneda,
  confirmada: false,
  ...extra,
});

export const divisasEjemplo: SolicitudDivisa[] = [
  {
    id: 'DIV-0004',
    orden: '10.00.31',
    cliente: 'INMOBILIARIA TRES ISLAS',
    ejecutivo: 'Cesar Toro',
    fecha: '2026-12-16',
    operacion: 'compra',
    divisa: 'USD',
    monto: 12500,
    tipoCambio: 18.42,
    cotizadaEl: '2026-12-16T10:05:00',
    recorrido: [
      op('DIV-0004-1', 'INMOBILIARIA TRES ISLAS', 'EMPRESA PAGADORA DEL NORTE', 'BBVA', '012580009876543210', 230250, 'MXN'),
      op('DIV-0004-2', 'EMPRESA PAGADORA DEL NORTE', 'MONEX CASA DE BOLSA', 'Banorte', '072580011223344556', 230250, 'MXN'),
      op('DIV-0004-3', 'MONEX CASA DE BOLSA', 'GLOBAL SUPPLY LLC', 'JPMorgan Chase', '021000021 · 483920115', 12500, 'USD'),
    ],
    movimientos: [],
  },
  {
    id: 'DIV-0003',
    orden: '10.00.28',
    cliente: 'AC POLLO ALIMENTOS',
    ejecutivo: 'Paola Felix',
    fecha: '2026-12-11',
    operacion: 'compra',
    divisa: 'USD',
    monto: 8000,
    tipoCambio: 18.37,
    cotizadaEl: '2026-12-11T09:30:00',
    recorrido: [
      op('DIV-0003-1', 'AC POLLO ALIMENTOS', 'EMPRESA PAGADORA DEL NORTE', 'Santander', '014580605512340011', 146960, 'MXN', { confirmada: true, comprobante: 'spei-10.00.28.pdf', fecha: '2026-12-11T13:12:00', por: 'Paola Felix' }),
      op('DIV-0003-2', 'EMPRESA PAGADORA DEL NORTE', 'MONEX CASA DE BOLSA', 'Banorte', '072580011223344556', 146960, 'MXN'),
      op('DIV-0003-3', 'MONEX CASA DE BOLSA', 'POULTRY EQUIPMENT INC', 'Wells Fargo', '121000248 · 77120034', 8000, 'USD'),
    ],
    movimientos: [{ tipo: 'pago', fecha: '2026-12-11T13:12:00', monto: 146960, moneda: 'MXN', nota: 'Depósito del cliente', por: 'Paola Felix' }],
  },
  {
    id: 'DIV-0002',
    orden: '10.00.26',
    cliente: 'RECSOLUTIONS',
    ejecutivo: 'Frank Operación',
    fecha: '2026-11-28',
    operacion: 'venta',
    divisa: 'USD',
    monto: 5000,
    tipoCambio: 18.21,
    cotizadaEl: '2026-11-28T11:00:00',
    recorrido: [
      op('DIV-0002-1', 'RECSOLUTIONS', 'MONEX CASA DE BOLSA', 'Banorte', '072580011223344556', 5000, 'USD', { confirmada: true, comprobante: 'swift-10.00.26.pdf', fecha: '2026-11-28T15:40:00', por: 'Paola Felix' }),
      op('DIV-0002-2', 'MONEX CASA DE BOLSA', 'RECSOLUTIONS', 'BBVA', '012580004455667788', 91050, 'MXN', { confirmada: true, comprobante: 'spei-10.00.26.pdf', fecha: '2026-11-29T10:02:00', por: 'Paola Felix' }),
    ],
    movimientos: [
      { tipo: 'pago', fecha: '2026-11-28T15:40:00', monto: 5000, moneda: 'USD', nota: 'Recibido del cliente', por: 'Paola Felix' },
      { tipo: 'pago', fecha: '2026-11-29T10:02:00', monto: 91050, moneda: 'MXN', nota: 'Pagado al cliente', por: 'Paola Felix' },
    ],
  },
  {
    id: 'DIV-0001',
    orden: '10.00.20',
    cliente: 'ABA SEGUROS, S.A. DE C.V.',
    ejecutivo: 'Cesar Toro',
    fecha: '2026-11-14',
    operacion: 'compra',
    divisa: 'EUR',
    monto: 3000,
    tipoCambio: 20.05,
    cotizadaEl: '2026-11-14T09:48:00',
    recorrido: [
      op('DIV-0001-1', 'ABA SEGUROS, S.A. DE C.V.', 'MONEX CASA DE BOLSA', 'Santander', '014580605598765432', 61390, 'MXN', { confirmada: true, comprobante: 'spei-10.00.20.pdf', fecha: '2026-11-14T12:30:00', por: 'Paola Felix' }),
      op('DIV-0001-2', 'MONEX CASA DE BOLSA', 'REASEGURADORA EUROPEA SA', 'Deutsche Bank', 'DE89 3704 0044 0532 0130 00', 3000, 'EUR', { confirmada: true, comprobante: 'swift-10.00.20.pdf', fecha: '2026-11-15T08:55:00', por: 'Paola Felix' }),
    ],
    movimientos: [
      { tipo: 'pago', fecha: '2026-11-14T12:30:00', monto: 61390, moneda: 'MXN', nota: 'Depósito del cliente', por: 'Paola Felix' },
      { tipo: 'devolucion', fecha: '2026-11-16T11:20:00', monto: 1240, moneda: 'MXN', nota: 'Diferencia por tipo de cambio devuelta al cliente', por: 'Paola Felix' },
    ],
  },
];
