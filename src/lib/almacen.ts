/**
 * Datos de Tesorería (y del Portal de clientes) guardados en el navegador mientras no hay servidor.
 * Cada pantalla y la bandeja de Pendientes leen de aquí, para que vean lo mismo.
 */
import { ordenesEjemplo, type OrdenPago } from '../data/pagos';
import { efectivosEjemplo, type Efectivo } from '../data/tesoreria';
import { divisasEjemplo, type SolicitudDivisa } from '../data/divisas';
import { financiamientosEjemplo, type Financiamiento } from '../data/financiamientos';
import { fondeosEjemplo, type Fondeo } from '../data/fondeos';
import { ingresosEjemplo, type Ingreso } from '../data/ingresos';
import { cuentasPortalEjemplo, type CuentaPortal } from '../data/portal';
import { movimientosEjemplo, type Movimiento } from '../data/conciliacion';
import { cargasEjemplo, custodiasEjemplo, type CargaSaldo, type Custodia } from '../data/saldos';
import { perfilesEjemplo, comprobantesEjemplo, type PerfilFiscal, type Comprobante } from '../data/facturacion';

export const CLAVES = {
  pagos: 'flujo:pagos:v1',
  efectivos: 'flujo:efectivos:v3',
  divisas: 'flujo:divisas:v1',
  financiamientos: 'flujo:financiamientos:v2',
  fondeos: 'flujo:fondeos:v1',
  ingresos: 'flujo:ingresos:v1',
  portal: 'flujo:portal:v1',
  perfiles: 'flujo:cfdi-perfiles:v1',
  comprobantes: 'flujo:cfdi-comprobantes:v1',
  movimientos: 'flujo:conciliacion:v1',
  cargas: 'flujo:saldos-cargas:v1',
  custodias: 'flujo:saldos-custodia:v1',
} as const;

function leer<T>(clave: string, ejemplo: T[]): T[] {
  try {
    const s = localStorage.getItem(clave);
    if (s) return JSON.parse(s) as T[];
  } catch {}
  return structuredClone(ejemplo);
}

export const leerPagos = () => leer<OrdenPago>(CLAVES.pagos, ordenesEjemplo);
export const leerEfectivos = () => leer<Efectivo>(CLAVES.efectivos, efectivosEjemplo);
export const leerDivisas = () => leer<SolicitudDivisa>(CLAVES.divisas, divisasEjemplo);
export const leerFinanciamientos = () => leer<Financiamiento>(CLAVES.financiamientos, financiamientosEjemplo);

export const leerFondeos = () => leer<Fondeo>(CLAVES.fondeos, fondeosEjemplo);
export const leerIngresos = () => leer<Ingreso>(CLAVES.ingresos, ingresosEjemplo);
export const leerPortal = () => leer<CuentaPortal>(CLAVES.portal, cuentasPortalEjemplo);
export const leerPerfiles = () => leer<PerfilFiscal>(CLAVES.perfiles, perfilesEjemplo);
export const leerCargas = () => leer<CargaSaldo>(CLAVES.cargas, cargasEjemplo);
export const leerCustodias = () => leer<Custodia>(CLAVES.custodias, custodiasEjemplo);
export const leerMovimientos = () => leer<Movimiento>(CLAVES.movimientos, movimientosEjemplo);
export const leerComprobantes = () => leer<Comprobante>(CLAVES.comprobantes, comprobantesEjemplo);

export const guardarEn = (clave: string, datos: unknown) => localStorage.setItem(clave, JSON.stringify(datos));
