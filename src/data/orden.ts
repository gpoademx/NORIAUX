import type { IconName } from '../components/Icon.astro';

/** `href` solo en los pasos que ya tienen página. */
export const pasos: { label: string; href?: string }[] = [
  { label: 'Datos, origen e ingresos', href: '/orden' },
  { label: 'Estrategias', href: '/estrategias-orden' },
  { label: 'Comisiones', href: '/comisiones' },
  { label: 'Traslados', href: '/traslados' },
  { label: 'Dispersiones', href: '/dispersiones' },
  { label: 'Aprobación', href: '/aprobacion' },
];

export const tiposIngreso: { value: string; corto: string; comprobante: string }[] = [
  { value: 'Transferencia bancaria (SPEI)', corto: 'Transferencia SPEI', comprobante: 'Comprobante SPEI' },
  { value: 'Depósito en efectivo', corto: 'Depósito en efectivo', comprobante: 'Ficha de depósito' },
  { value: 'Cheque', corto: 'Cheque', comprobante: 'Imagen del cheque' },
];

export const bancos = ['ACTINVER', 'BBVA', 'Banamex', 'Banorte', 'HSBC', 'Santander', 'Scotiabank', '[OTRO BANCO]'];

export interface Estrategia {
  id: string;
  label: string;
  icon: IconName;
  /** Clase de color de Tailwind para el ícono */
  color: string;
}

export const estrategias: Estrategia[] = [
  { id: 'transferencia', label: 'Transferencia', icon: 'arrows', color: 'text-s-transferencia' },
  { id: 'efectivo', label: 'Efectivo', icon: 'list', color: 'text-s-efectivo' },
  { id: 'sindicato', label: 'Sindicato', icon: 'club', color: 'text-s-sindicato' },
  { id: 'caja', label: 'Caja de ahorro', icon: 'pawn', color: 'text-s-caja' },
  { id: 'eleven', label: 'Eleven', icon: 'columns', color: 'text-s-eleven' },
  { id: 'sofom', label: 'SOFOM', icon: 'sofom', color: 'text-s-sofom' },
  { id: 'sincruce', label: 'Sin cruce', icon: 'arrow-up-right', color: 'text-s-sincruce' },
];

/** Quién registra la orden. Datos de ejemplo hasta que haya inicio de sesión. */
export const sesion = { ejecutivo: 'Leonel Operación', registradoPor: 'Valentina Ortega' };

export const clientes = ['CONFORT TOTAL', 'A.C. PLUMA NORESTE', 'DOBLE C DESARROLLOS', 'COMERCIAL NORTEÑA', '[OTRO CLIENTE]'];

/** Datos que vienen del alta del cliente (de ejemplo). `tarjetasEleven`: tarjetas que ya tiene emitidas. */
export const datosCliente: Record<string, { tarjetasEleven: number }> = {
  'CONFORT TOTAL': { tarjetasEleven: 4 },
  'COMERCIAL NORTEÑA': { tarjetasEleven: 0 },
};
export const tiposOperacion = ['Comisión', '[OTRO TIPO]'];
export const monedas = ['MXN', 'USD'];
export const empresas = ['Nereo Constructora', 'Grupo Río', 'Kuspit'];
export const cuentasOrigen = ['[BANCO] · [CUENTA 1]', '[BANCO] · [CUENTA 2]'];
/** Subtotal = depósito sin IVA; Total = depósito con IVA; Monto específico = un monto capturado a mano. */
export const basesCalculo = ['Subtotal', 'Total', 'Monto específico'];

export const canalesCobro = ['Transferencia', 'Efectivo', 'Cheque'];

/** Dispersiones de la orden (paso 5). Los montos se calculan en el navegador. */
export const dispersionesDef: { id: string; titulo: string; icon: IconName; banco: string; estrategia: string }[] = [
  { id: 'retorno', titulo: 'Retorno al cliente', icon: 'pawn', banco: 'BBVA · **** 1234', estrategia: 'Retorno de capital' },
  { id: 'utilidad', titulo: 'Utilidad restante', icon: 'diamond', banco: 'BANORTE · **** 9876', estrategia: 'Utilidad de la operación' },
];

/** Beneficiarios disponibles para el retorno al cliente, con sus cuentas (paso 5). */
export const beneficiarios: { nombre: string; cuentas: string[] }[] = [
  { nombre: 'CONFORT TOTAL', cuentas: ['BBVA · **** 1234', 'BANORTE · **** 9876', 'SANTANDER · **** 4521'] },
  { nombre: '[BENEFICIARIO 2]', cuentas: ['[BANCO] · **** 0000', '[BANCO] · **** 1111'] },
  { nombre: '[BENEFICIARIO 3]', cuentas: ['[BANCO] · **** 2222'] },
];
