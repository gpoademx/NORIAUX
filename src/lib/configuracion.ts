/** Parámetros globales de Configuración, guardados en este navegador (mientras no hay servidor). */

export type Impresion = 'siempre' | 'completa' | 'autorizada';
export interface ConfigOrdenes {
  impresion: Impresion;
  /** Comisión máxima de traslados, en % */
  tope: number;
  /** Tolerancia de saldo en dispersiones, en MXN (0.00 a 1.00) */
  tolerancia: number;
  /** Bancos cuyas cuentas no se quedan con comisión de traslado */
  bancosSinComision: string[];
  /** Permitir resguardo pendiente de registrar */
  resguardoPendiente: boolean;
}
/** Valores de NORIA (y los que se aplican si no se configuran: 1.5 % y 0.01) */
export const configOrdenesBase: ConfigOrdenes = { impresion: 'siempre', tope: 1.5, tolerancia: 0.01, bancosSinComision: [], resguardoPendiente: true };

const CLAVE = 'flujo:configuracion:ordenes:v1';
export function leerConfigOrdenes(): ConfigOrdenes {
  try {
    const s = localStorage.getItem(CLAVE);
    if (s) return { ...configOrdenesBase, ...JSON.parse(s) };
  } catch {}
  return structuredClone(configOrdenesBase);
}
export const guardarConfigOrdenes = (c: ConfigOrdenes) => localStorage.setItem(CLAVE, JSON.stringify(c));

/** Límites de depósito de las empresas pagadoras (vacío = sin límite) */
export interface ConfigLimites {
  operacion: number | null;
  mensual: number | null;
  anual: number | null;
  /** Porcentajes de uso a los que se avisa (pueden pasar de 100); vacío = no avisar */
  avisos: number[];
}
export const configLimitesBase: ConfigLimites = { operacion: null, mensual: null, anual: null, avisos: [] };
const LIMITES = 'flujo:configuracion:limites:v1';
export function leerConfigLimites(): ConfigLimites {
  try {
    const s = localStorage.getItem(LIMITES);
    if (s) return { ...configLimitesBase, ...JSON.parse(s) };
  } catch {}
  return structuredClone(configLimitesBase);
}
export const guardarConfigLimites = (c: ConfigLimites) => localStorage.setItem(LIMITES, JSON.stringify(c));

/** Notificaciones por correo: qué tipos de correo se envían (como NORIA: todos menos el de límite de depósito) */
export type Correo = 'revision' | 'aprobada' | 'rechazada' | 'cancelada' | 'bienvenida' | 'limite';
export const correosBase: Record<Correo, boolean> = { revision: true, aprobada: true, rechazada: true, cancelada: true, bienvenida: true, limite: false };
const CORREOS = 'flujo:configuracion:correos:v1';
export function leerCorreos(): Record<Correo, boolean> {
  try {
    const s = localStorage.getItem(CORREOS);
    if (s) return { ...correosBase, ...JSON.parse(s) };
  } catch {}
  return { ...correosBase };
}
export const guardarCorreos = (c: Record<Correo, boolean>) => localStorage.setItem(CORREOS, JSON.stringify(c));

/** Asistente con Claude. De la llave solo se guarda el final (la llave completa va cifrada al servidor). */
export interface ConfigAsistente {
  encendido: boolean;
  /** Tope de gasto mensual en USD; 0 = sin tope */
  tope: number;
  /** Tiempo máximo por consulta, en segundos (10 a 600) */
  tiempo: number;
  /** Últimos 4 caracteres de la llave guardada; null = sin llave */
  llaveFinal: string | null;
  /** Lo gastado este mes, en USD (lo informa el servidor) */
  gastado: number;
  modificado: string;
}
/** Como en NORIA: encendido, US$50, 90 s, llave ····kAAA, US$0.94 gastado, modificado 10/12/2026 6:56:45 p.m. */
export const asistenteBase: ConfigAsistente = { encendido: true, tope: 50, tiempo: 90, llaveFinal: 'kAAA', gastado: 0.94, modificado: '2026-12-10T18:56:45' };
const ASISTENTE = 'flujo:configuracion:asistente:v1';
export function leerAsistente(): ConfigAsistente {
  try {
    const s = localStorage.getItem(ASISTENTE);
    if (s) return { ...asistenteBase, ...JSON.parse(s) };
  } catch {}
  return { ...asistenteBase };
}
export const guardarAsistente = (c: ConfigAsistente) => localStorage.setItem(ASISTENTE, JSON.stringify(c));
