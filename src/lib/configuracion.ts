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
  /** Bancos en los que, si el cliente deposita, la orden cobra la comisión del proveedor de tipo banco externo */
  bancosComisionExterna: string[];
  /** Permitir resguardo pendiente de registrar */
  resguardoPendiente: boolean;
  /** Tasa general de IVA: clave de la opción en Catálogos → Tasas de IVA */
  iva: string;
  /** Tarifas generales, en %: se usan si la ficha no declara la suya */
  comisionistaSindicato: number;
  proveedorEfectivo: number;
  /** El proveedor de efectivo suma IVA a su comisión */
  efectivoSumaIva: boolean;
}
/** Valores de NORIA (sin configurar, la tolerancia es 0.01; el tope es obligatorio) */
export const configOrdenesBase: ConfigOrdenes = { impresion: 'siempre', tope: 1.5, tolerancia: 0.01, bancosSinComision: [], bancosComisionExterna: ['KUSPIT'], resguardoPendiente: true, iva: 'iva-16', comisionistaSindicato: 2, proveedorEfectivo: 0.6, efectivoSumaIva: true };

const CLAVE = 'flujo:configuracion:ordenes:v1';
export function leerConfigOrdenes(): ConfigOrdenes {
  try {
    const s = localStorage.getItem(CLAVE);
    if (s) return { ...configOrdenesBase, ...JSON.parse(s) };
  } catch {}
  return structuredClone(configOrdenesBase);
}
export const guardarConfigOrdenes = (c: ConfigOrdenes) => localStorage.setItem(CLAVE, JSON.stringify(c));

/** Empresa (con lo que se firman los correos) y metas contra las que comparan los reportes */
export interface ConfigEmpresa {
  nombre: string;
  /** Ruta o dirección de la imagen */
  logo: string;
  /** Tiempo objetivo de los retornos, en horas naturales */
  retornoHoras: number;
  /** Cuántos registros activos debe haber; null = sin meta */
  metaClientes: number | null;
  metaEmpresas: number | null;
  metaCuentas: number | null;
}
export const configEmpresaBase: ConfigEmpresa = { nombre: '', logo: '', retornoHoras: 48, metaClientes: null, metaEmpresas: null, metaCuentas: null };
const EMPRESA = 'flujo:configuracion:empresa:v1';
export function leerConfigEmpresa(): ConfigEmpresa {
  try {
    const s = localStorage.getItem(EMPRESA);
    if (s) return { ...configEmpresaBase, ...JSON.parse(s) };
  } catch {}
  return { ...configEmpresaBase };
}
export const guardarConfigEmpresa = (c: ConfigEmpresa) => localStorage.setItem(EMPRESA, JSON.stringify(c));

/** Máximo que puede recibir cada empresa (vacío = sin límite) */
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
