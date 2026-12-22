/**
 * Estado de cuenta de una empresa (en NORIA: Directorio → Empresas → Ver).
 * NORIA lo arma del ledger: la capa COMPANY da el estado de cuenta global de la empresa y la capa ACCOUNT el de
 * cada cuenta bancaria. Cada movimiento trae fecha, categoría, entidad, referencia, detalle (con su estado) e importe.
 * ACABADOS Y MANTENIMIENTO SIERRA trae los mismos movimientos y órdenes que NORIA; las demás empresas se arman con
 * las órdenes de Reportes que tienen a la empresa como destino.
 */
import { ordenesReporte, excluida, type EstatusReporte, type Moneda } from './reportes';
import type { Contraparte } from './contrapartes';

export interface MovimientoLedger {
  id: string;
  fecha: string;
  categoria: 'Ingreso' | 'Egreso';
  entidad: string;
  referencia: string;
  tipoReferencia: string;
  detalle: string;
  estado: string;
  /** Positivo = entra; negativo = sale */
  importe: number;
  moneda: Moneda;
  /** CLABE de la cuenta bancaria por donde pasó (capa ACCOUNT) */
  clabe: string;
}
export interface OrdenRelacionada {
  orden: string;
  fecha: string;
  cliente: string;
  total: number;
  moneda: Moneda;
  estatus: EstatusReporte;
}

const SANTANDER = '014580934620907204';
const mov = (id: string, fecha: string, importe: number, detalle: string): MovimientoLedger => ({
  id,
  fecha,
  categoria: importe < 0 ? 'Egreso' : 'Ingreso',
  entidad: 'Company',
  referencia: id,
  tipoReferencia: 'Cuenta',
  detalle,
  estado: 'Publicado',
  importe,
  moneda: 'MXN',
  clabe: SANTANDER,
});

const deNoria: Record<string, { movimientos: MovimientoLedger[]; ordenes: OrdenRelacionada[] }> = {
  'EMP-00031': {
    movimientos: [
      mov('1794498742355', '2026-11-12', -39827.59, 'Traslado reconciliado — OC 89.99.22'),
      mov('1794498698012', '2026-11-11', 40000, 'Depósito cliente — OC 89.99.22'),
      mov('1794436353785', '2026-11-10', 92300, 'Depósito cliente — OC 00.00.06'),
      mov('1794355717520', '2026-11-09', 61350.68, 'Depósito cliente — OC 01.01.01'),
    ],
    ordenes: [
      { orden: '89.99.22', fecha: '2026-11-12', cliente: 'CINCUENTA ESTUDIOS, S.A. DE C.V.', total: 40000, moneda: 'MXN', estatus: 'pendiente' },
      { orden: '00.00.06', fecha: '2026-11-11', cliente: 'ESTEBAN MORALES QUIROGA', total: 92300, moneda: 'MXN', estatus: 'pendiente' },
      { orden: '01.01.01', fecha: '2026-11-10', cliente: 'MARKETING Y SOLUCIONES AFINES', total: 61350.68, moneda: 'MXN', estatus: 'pendiente' },
      { orden: '10.00.10-CAN', fecha: '2026-10-27', cliente: 'SERVICIOS ESPECIALIZADOS DE ALMACEN SOL', total: 12000, moneda: 'MXN', estatus: 'cancelado' },
      { orden: '00.00.01-CAN', fecha: '2026-10-21', cliente: 'sistemasprueba1111111', total: 20000, moneda: 'MXN', estatus: 'cancelado' },
    ],
  },
};

/** Movimientos (más reciente primero) y órdenes de una empresa */
export function estadoDeCuenta(e: Contraparte) {
  const fijo = deNoria[e.codigo];
  if (fijo) return fijo;
  const propias = ordenesReporte.filter((o) => o.destino === e.nombre);
  const clabe = e.cuentas[0]?.clabe ?? '';
  const movimientos = propias
    .filter((o) => !excluida(o))
    .map((o, i) => ({ ...mov(String(1794500000000 + i * 7919), o.fecha, o.total, `Depósito cliente — OC ${o.orden}`), moneda: o.moneda, clabe }));
  const ordenes = propias.map((o) => ({ orden: o.orden, fecha: o.fecha, cliente: o.origen, total: o.total, moneda: o.moneda, estatus: o.estatus }));
  return { movimientos, ordenes };
}
