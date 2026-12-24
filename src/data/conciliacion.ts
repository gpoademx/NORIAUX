/**
 * Tesorería · Conciliación bancaria (mismo proceso que NORIA).
 * Por cuenta bancaria: se importa el estado de cuenta (CSV, XLSX u OFX, máximo 10 MiB; cuenta y moneda
 * se validan antes de guardar), se revisan las coincidencias y se confirman las aplicaciones a facturas.
 * Solo los abonos positivos pueden aplicarse a un CFDI; las sugerencias requieren confirmación.
 */
import { contrapartesDirectorio } from './contrapartes';

export type EstadoMovimiento = 'porConciliar' | 'sugerencia' | 'aplicado' | 'cargo';

export interface CuentaBancaria {
  id: string;
  empresa: string;
  banco: string;
  alias: string;
  moneda: 'MXN' | 'USD';
}

export interface Movimiento {
  id: string;
  cuenta: string;
  /** ISO */
  fecha: string;
  descripcion: string;
  referencia?: string;
  /** Positivo = abono, negativo = cargo */
  monto: number;
  /** Factura sugerida o aplicada (folio del CFDI) */
  factura?: string;
  estado: EstadoMovimiento;
}

export const estadosMovimiento: Record<EstadoMovimiento, { nombre: string; plural: string; chip: string; punto: string }> = {
  porConciliar: { nombre: 'Por conciliar', plural: 'Por conciliar', chip: 'bg-warn/10 text-warn-fg', punto: 'text-warn' },
  sugerencia: { nombre: 'Sugerencia por confirmar', plural: 'Sugerencias', chip: 'bg-sky/10 text-sky-fg', punto: 'text-sky' },
  aplicado: { nombre: 'Aplicado a factura', plural: 'Aplicados', chip: 'bg-ok/10 text-ok-fg', punto: 'text-ok' },
  cargo: { nombre: 'Cargo', plural: 'Cargos', chip: 'bg-tinte/[0.05] text-muted', punto: 'text-muted' },
};

/** Formatos y tamaño que acepta la importación */
export const formatosEstadoCuenta = ['.csv', '.xlsx', '.ofx'];
export const tamanoMaximo = 10 * 1024 * 1024;

// ---------- Datos de ejemplo ----------
// La cuenta AFIRME de ACEROS PERFILES ORIENTE es la de NORIA; las demás salen del Directorio.
// En NORIA esa cuenta no tiene movimientos importados.
export const cuentasBancarias: CuentaBancaria[] = [
  { id: 'EMP-00056-AFIRME', empresa: 'ACEROS PERFILES ORIENTE, S.A. DE C.V.', banco: 'AFIRME', alias: 'AFIRME MXN', moneda: 'MXN' },
  ...contrapartesDirectorio
    .filter((c) => c.tipo === 'empresa' && c.activo)
    .flatMap((c) => c.cuentas.map((cta, i) => ({ id: `${c.codigo}-${i}`, empresa: c.nombre, banco: cta.banco, alias: cta.titular ?? `${cta.banco} ····${cta.clabe.slice(-4)}`, moneda: 'MXN' as const }))),
];
export const movimientosEjemplo: Movimiento[] = [];
