/**
 * Directorio: empresas, proveedores, sindicatos, comisionistas y grupos empresariales (datos de ejemplo).
 * Cada tipo es una pestaña de /directorio con las mismas columnas e indicadores que tenía su pantalla en NORIA,
 * ordenados de forma más compacta. Los nombres en mayúsculas vienen de las capturas de NORIA; los de
 * Grupo Río / Vértice / Altamar son los que se eligen en Estrategias.
 */
import type { IconName } from '../components/Icon.astro';
import type { Contacto, Cuenta } from '../lib/directorio';
import { GRUPO_PRINCIPAL, catalogoEstrategias, type PasoFlujo } from './estrategias';
import { mxn } from './inicio';

export { GRUPO_PRINCIPAL, mxn };

export type TipoContraparte = 'empresa' | 'proveedor' | 'sindicato' | 'comisionista';

export interface InfoTipo {
  clave: TipoContraparte;
  /** Ruta de la pestaña: /directorio/<slug> */
  slug: string;
  nombre: string;
  plural: string;
  descripcion: string;
  icono: IconName;
  texto: string;
  prefijo: string;
  /** "Activa"/"Inactiva" en lugar de "Activo"/"Inactivo" */
  femenino: boolean;
}

export const tiposContraparte: InfoTipo[] = [
  { clave: 'empresa', slug: 'empresas', nombre: 'Empresa', plural: 'Empresas', descripcion: 'Las empresas y el grupo empresarial al que pertenecen.', icono: 'building', texto: 'text-brand-soft', prefijo: 'EMP', femenino: true },
  { clave: 'proveedor', slug: 'proveedores', nombre: 'Proveedor', plural: 'Proveedores', descripcion: 'Los proveedores del sistema y sus egresos.', icono: 'truck', texto: 'text-s-caja', prefijo: 'PRV', femenino: false },
  { clave: 'sindicato', slug: 'sindicatos', nombre: 'Sindicato', plural: 'Sindicatos', descripcion: 'Los sindicatos, sus representantes y saldos.', icono: 'club', texto: 'text-s-sindicato', prefijo: 'SIN', femenino: false },
  { clave: 'comisionista', slug: 'comisionistas', nombre: 'Comisionista', plural: 'Comisionistas', descripcion: 'Los comisionistas, sus planes de comisión y pagos.', icono: 'percent', texto: 'text-s-sofom', prefijo: 'COM', femenino: false },
];
export const infoTipo = (t: TipoContraparte) => tiposContraparte.find((x) => x.clave === t)!;

export type Monto = 'ingresos' | 'egresos' | 'comisionRetenida' | 'fiscal' | 'concentradora' | 'pagos' | 'saldoFavor';
/** Papel de la empresa en los flujos de las estrategias */
export const tiposEmpresa = ['Receptora', 'Intermediaria', 'Pagadora'] as const;
export type TipoEmpresa = (typeof tiposEmpresa)[number];
/** Color del chip de cada tipo */
export const colorTipoEmpresa: Record<TipoEmpresa, string> = {
  Receptora: 'border-ok/40 bg-ok-bg text-ok-fg',
  Intermediaria: 'border-warn/40 bg-warn-bg text-warn-fg',
  Pagadora: 'border-sky/40 bg-sky-bg text-sky-fg',
};

export interface Contraparte {
  codigo: string;
  tipo: TipoContraparte;
  nombre: string;
  /** En NORIA algunos sindicatos y comisionistas no tienen RFC */
  rfc?: string | undefined;
  activo: boolean;
  /** Cuándo se dio de alta (AAAA-MM-DD); la pone directorioDatos al guardar */
  alta?: string | undefined;
  /** Empresas */
  grupo?: string;
  tipoEmpresa?: TipoEmpresa;
  /** Sindicatos */
  representante?: string | undefined;
  /** Comisionistas: cobro vía sindicato (%) sobre su comisión; vacío = 2% (NORIA: Ajustes del comisionista) */
  cobroSindicato?: number | undefined;
  numPagos?: number;
  /** Proveedores */
  movimientos?: number;
  montos?: Partial<Record<Monto, number>>;
  contacto?: Contacto;
  /** Dirección (en NORIA aparece en la información general de la empresa) */
  direccion?: string;
  ciudad?: string;
  estado?: string;
  cp?: string;
  /** Empresas (en NORIA: Editar empresa) */
  representanteLegal?: string;
  regimen?: string;
  giro?: string;
  /** A qué intermediarias puede trasladar: sin valor = cualquiera del grupo; lista = solo esas (códigos) */
  trasladosA?: string[] | undefined;
  /** Comisionistas de la empresa y su porcentaje */
  comisionistasEmpresa?: { codigo: string; comision?: number | undefined }[] | undefined;
  /** Bloquear comisiones de traslado: no se queda con la comisión de paso al mandar fondos a otra empresa */
  bloquearComisionTraslado?: boolean | undefined;
  /** Empresas: su propio máximo a recibir, en pesos. Lo vacío usa el general de Configuración › Límites de depósito */
  limites?: { operacion?: number | undefined; mensual?: number | undefined; anual?: number | undefined } | undefined;
  /** Sindicatos: empresas con las que trabaja (códigos), en su pestaña Empresas como en NORIA */
  empresas?: string[] | undefined;
  /** Proveedores: lo que cobran (Comisiones y cargos, como en NORIA) */
  cargos?: CargosProveedor | undefined;
  /** Socios (como en el cliente): se dan de alta en la pestaña Socios */
  socios?: { id: string; nombre: string; rfc?: string | undefined }[];
  documentos?: { id: string; nombre: string; tamano: number; fecha: string }[];
  cuentas: Cuenta[];
}

/** Lo que cobra un proveedor (en NORIA: Editar proveedor › Comisiones y cargos) */
export interface CargosProveedor {
  /** Comisión por manejar el efectivo, en %, sobre el monto entregado; sin ella no puede ser fuente de efectivo */
  comision?: number | undefined;
  comisionIva?: boolean | undefined;
  /** Proveedores de tarjetas: costo por tarjeta, en pesos */
  costoTarjeta?: number | undefined;
  tarjetaIva?: boolean | undefined;
  /** Se puede elegir como destino de dispersión */
  destinoDispersion?: boolean | undefined;
  /** Comisión mensual por volumen: la tasa del tramo del volumen total del mes se aplica completa (no progresiva) */
  tramos?: { hasta?: number | undefined; comision?: number | undefined }[] | undefined;
  tramosIva?: boolean | undefined;
}

export interface Grupo {
  nombre: string;
  descripcion?: string | undefined;
  /** Comisión del grupo en %; null = meta-grupo ("Variable": cada grupo miembro tiene su tasa) */
  comision: number | null;
  activo: boolean;
  /** Logo para el encabezado de los imprimibles (PNG o JPG, reducido a 256 px) */
  logo?: { nombre: string; url: string } | undefined;
  /** Hoja del reporte general de flujos */
  hoja?: string | undefined;
  /** Meta-grupo: los grupos que agrupa */
  grupos?: string[] | undefined;
  /** Meta-grupo: la tasa meta (%) de cada grupo miembro, por nombre; sin capturar cuenta como 0 */
  tasas?: Record<string, number> | undefined;
  /** Sindicatos compatibles con el grupo (códigos). Se configuran solo en Editar grupo › Empresas */
  sindicatos?: string[] | undefined;
}

/** Hojas del reporte general de flujos (Editar grupo › Datos generales) */
export const hojasReporte = ['PRUEBA', 'RÍO', 'VÉRTICE', 'ALTAMAR', 'MTY', 'DALIA', 'DENALI', 'MAYAB', 'PRADERA', 'ALBORADA'] as const;

// ---------- Montos y cálculos ----------
export const monto = (c: Contraparte, m: Monto) => c.montos?.[m] ?? 0;
export const balance = (c: Contraparte) => monto(c, 'ingresos') - monto(c, 'egresos');
export const egresosProveedor = (c: Contraparte) => monto(c, 'fiscal') + monto(c, 'concentradora');
export const pct = (n: number) => `${n.toLocaleString('es-MX', { maximumFractionDigits: 2 })} %`;
export const comisionGrupo = (g: Grupo) => (g.comision == null ? 'Variable' : pct(g.comision));
/** "Con transacciones": tiene algún monto, movimiento o pago */
export const conTransacciones = (c: Contraparte) => Object.values(c.montos ?? {}).some((v) => v) || !!c.movimientos || !!c.numPagos;

const suma = (l: Contraparte[], f: (c: Contraparte) => number) => l.reduce((a, c) => a + f(c), 0);

// ---------- Columnas de cada pestaña (además de Nombre, que va siempre primero) ----------
export interface Columna {
  clave: string;
  titulo: string;
  /** Monto: se alinea a la derecha, se puede ordenar y en cero se muestra "—" */
  dinero?: boolean;
  numero?: boolean;
  /** Color del valor (clase de Tailwind) */
  texto?: string;
  ancho?: string;
  valor: (c: Contraparte) => number | string;
}

export const columnas: Record<TipoContraparte, Columna[]> = {
  empresa: [
    { clave: 'grupo', titulo: 'Grupo', ancho: 'w-[11rem]', valor: (c) => c.grupo ?? '' },
    { clave: 'tipoEmpresa', titulo: 'Tipo', ancho: 'w-[6rem]', valor: (c) => c.tipoEmpresa ?? '' },
    { clave: 'ingresos', titulo: 'Ingresos', dinero: true, texto: 'text-ok-fg', valor: (c) => monto(c, 'ingresos') },
    { clave: 'egresos', titulo: 'Egresos', dinero: true, texto: 'text-danger-fg', valor: (c) => monto(c, 'egresos') },
    { clave: 'comisionRetenida', titulo: 'Com. retenida', dinero: true, texto: 'text-fg-2', valor: (c) => monto(c, 'comisionRetenida') },
    { clave: 'balance', titulo: 'Balance', dinero: true, texto: 'text-brand-soft', valor: balance },
  ],
  proveedor: [
    { clave: 'egresos', titulo: 'Egresos', dinero: true, texto: 'text-ok-fg', valor: egresosProveedor },
    { clave: 'fiscal', titulo: 'Fiscal', dinero: true, texto: 'text-fg-2', valor: (c) => monto(c, 'fiscal') },
    { clave: 'concentradora', titulo: 'Concentradora', dinero: true, texto: 'text-fg-2', valor: (c) => monto(c, 'concentradora') },
    { clave: 'movimientos', titulo: 'Movs.', numero: true, ancho: 'w-[5rem]', valor: (c) => c.movimientos ?? 0 },
  ],
  sindicato: [
    { clave: 'representante', titulo: 'Representante', valor: (c) => c.representante ?? '' },
    { clave: 'ingresos', titulo: 'Ingresos', dinero: true, texto: 'text-ok-fg', valor: (c) => monto(c, 'ingresos') },
    { clave: 'egresos', titulo: 'Egresos', dinero: true, texto: 'text-danger-fg', valor: (c) => monto(c, 'egresos') },
    { clave: 'balance', titulo: 'Balance', dinero: true, texto: 'text-brand-soft', valor: balance },
  ],
  comisionista: [
    { clave: 'pagos', titulo: 'Pagos', dinero: true, texto: 'text-fg-2', valor: (c) => monto(c, 'pagos') },
    { clave: 'numPagos', titulo: 'Núm. pagos', numero: true, ancho: 'w-[6rem]', valor: (c) => c.numPagos ?? 0 },
    { clave: 'saldoFavor', titulo: 'Saldo a favor', dinero: true, texto: 'text-ok-fg', valor: (c) => monto(c, 'saldoFavor') },
  ],
};

// ---------- Indicadores de cada pestaña (se calculan con lo que se está mostrando) ----------
export interface Indicador {
  titulo: string;
  nota?: string;
  icono: IconName;
  texto: string;
  /** lista: lo que se muestra; todos: todos los de ese tipo */
  valor: (lista: Contraparte[], todos: Contraparte[]) => string;
}

const total: Indicador = { titulo: 'Total', icono: 'list', texto: 'text-fg', valor: (l, t) => `${l.length} / ${t.length}` };
const activos = (f: boolean): Indicador => ({ titulo: f ? 'Activas' : 'Activos', icono: 'check-square', texto: 'text-ok-fg', valor: (_, t) => String(t.filter((c) => c.activo).length) });

export const indicadores: Record<TipoContraparte, Indicador[]> = {
  empresa: [
    total,
    activos(true),
    { titulo: 'Ingresos', nota: 'solo externos', icono: 'trending', texto: 'text-ok-fg', valor: (l) => mxn(suma(l, (c) => monto(c, 'ingresos'))) },
    { titulo: 'Egresos', nota: 'solo externos', icono: 'arrow-up-right', texto: 'text-danger-fg', valor: (l) => mxn(suma(l, (c) => monto(c, 'egresos'))) },
    { titulo: 'Com. retenida', icono: 'percent', texto: 'text-fg-2', valor: (l) => mxn(suma(l, (c) => monto(c, 'comisionRetenida'))) },
    { titulo: 'Balance', icono: 'scale', texto: 'text-brand-soft', valor: (l) => mxn(suma(l, balance)) },
  ],
  proveedor: [
    total,
    activos(false),
    { titulo: 'Con cuenta', icono: 'card', texto: 'text-fg', valor: (l) => String(l.filter((c) => c.cuentas.length).length) },
    { titulo: 'Con movimientos', icono: 'rows', texto: 'text-fg', valor: (l) => String(l.filter((c) => c.movimientos).length) },
    { titulo: 'Egresos a proveedor', icono: 'trending', texto: 'text-ok-fg', valor: (l) => mxn(suma(l, egresosProveedor)) },
    { titulo: 'Egreso fiscal', icono: 'receipt', texto: 'text-fg-2', valor: (l) => mxn(suma(l, (c) => monto(c, 'fiscal'))) },
    { titulo: 'Egreso concentradora', icono: 'wallet', texto: 'text-fg-2', valor: (l) => mxn(suma(l, (c) => monto(c, 'concentradora'))) },
  ],
  sindicato: [
    total,
    activos(false),
    { titulo: 'Ingresos', icono: 'trending', texto: 'text-ok-fg', valor: (l) => mxn(suma(l, (c) => monto(c, 'ingresos'))) },
    { titulo: 'Egresos', icono: 'arrow-up-right', texto: 'text-danger-fg', valor: (l) => mxn(suma(l, (c) => monto(c, 'egresos'))) },
    { titulo: 'Balance', icono: 'scale', texto: 'text-brand-soft', valor: (l) => mxn(suma(l, balance)) },
  ],
  comisionista: [
    total,
    activos(false),
    { titulo: 'Pagos a comisionistas', icono: 'trending', texto: 'text-fg-2', valor: (l) => mxn(suma(l, (c) => monto(c, 'pagos'))) },
    { titulo: 'Saldo a favor', icono: 'shield', texto: 'text-ok-fg', valor: (l) => mxn(suma(l, (c) => monto(c, 'saldoFavor'))) },
  ],
};

// ---------- En qué estrategias aparece cada una ----------
const pasosDe = (e: (typeof catalogoEstrategias)[number]): PasoFlujo[] => [...(e.flujo ?? []), ...(e.variantes ?? []).flatMap((v) => v.flujo)];
/** Estrategias donde esta empresa ocupa siempre un paso (no se elige). No se puede eliminar ni desactivar. */
export const fijaEn = (nombre: string) => catalogoEstrategias.filter((e) => pasosDe(e).some((p) => p.empresaFija === nombre)).map((e) => e.label);
/** Estrategias en las que se puede elegir un proveedor o un sindicato. */
export const estrategiasPorTipo: Partial<Record<TipoContraparte, string[]>> = {
  proveedor: catalogoEstrategias.filter((e) => pasosDe(e).some((p) => p.catalogo === 'proveedores')).map((e) => e.label),
  sindicato: catalogoEstrategias.filter((e) => pasosDe(e).some((p) => p.catalogo === 'sindicatos')).map((e) => e.label),
};

// ---------- Datos de ejemplo ----------
export const gruposDirectorio: Grupo[] = [
  { nombre: 'GRUPO DE PRUEBA', hoja: 'PRUEBA', descripcion: 'Para probar el flujo de una orden.', comision: 1.5, activo: true },
  { nombre: 'Grupo Río', hoja: 'RÍO', descripcion: 'Grupo principal: sus órdenes se ejecutan sin cambio de grupo.', comision: 1.5, activo: true },
  { nombre: 'Grupo Vértice', hoja: 'VÉRTICE', comision: 1.5, activo: true },
  { nombre: 'Grupo Altamar', hoja: 'ALTAMAR', comision: 1.5, activo: true },
  { nombre: 'GRUPO MTY', hoja: 'MTY', comision: 1.5, activo: true, sindicatos: ['SIN-09001', 'SIN-00010', 'SIN-00030'] },
  { nombre: 'GRUPO DALIA', hoja: 'DALIA', comision: 1.5, activo: true },
  { nombre: 'GRUPO DENALI', hoja: 'DENALI', grupos: ['GRUPO MTY', 'GRUPO DALIA'], tasas: { 'GRUPO MTY': 1.5, 'GRUPO DALIA': 1.5 }, comision: null, activo: true },
  { nombre: 'GRUPO MAYAB', hoja: 'MAYAB', comision: 1.5, activo: true },
  { nombre: 'GRUPO PRADERA', hoja: 'PRADERA', comision: 0, activo: false },
  { nombre: 'GRUPO ALBORADA', hoja: 'ALBORADA', comision: 0, activo: false },
];

const cta = (banco: string, clabe: string, saldo = 0, titular?: string): Cuenta => ({ banco, clabe, saldo, titular });

export const contrapartesDirectorio: Contraparte[] = [
  // ----- Empresas -----
  // De prueba (siempre aparecen en el paso 1 de la orden; ver lib/directorioDatos)
  { codigo: 'EMP-09001', tipo: 'empresa', nombre: 'EMPRESA DE PRUEBA', rfc: 'EPR201201AB1', activo: true, grupo: 'GRUPO DE PRUEBA', tipoEmpresa: 'Receptora', cuentas: [cta('BBVA', '012580000000001111', 150000), cta('Banorte', '072580000000002222', 80000)], limites: { operacion: 100000, mensual: 300000 }, montos: {} },
  { codigo: 'EMP-00001', tipo: 'empresa', nombre: 'Grupo Río', rfc: 'SRF100827E38', activo: true, grupo: 'Grupo Río', tipoEmpresa: 'Receptora', contacto: { nombre: 'Tesorería Grupo Río', email: 'tesoreria@gruporio.mx', telefono: '81 1000 2000' }, cuentas: [cta('BBVA', '012580027384395906', 245000), cta('Banorte', '072580203569829158', 81200)], montos: { ingresos: 1250000, egresos: 610000, comisionRetenida: 18750 } },
  { codigo: 'EMP-00002', tipo: 'empresa', nombre: 'Nereo Constructora', rfc: 'URZ120908GW5', activo: true, grupo: 'Grupo Río', tipoEmpresa: 'Pagadora', cuentas: [cta('Santander', '014580835304629541', 52000)], montos: { ingresos: 480000, egresos: 215000, comisionRetenida: 7200 } },
  { codigo: 'EMP-00003', tipo: 'empresa', nombre: 'Kuspit', rfc: 'ZTW150414C31', activo: true, grupo: 'Grupo Río', tipoEmpresa: 'Intermediaria', cuentas: [cta('ACTINVER', '133580002420761220')], montos: {} },
  { codigo: 'EMP-00004', tipo: 'empresa', nombre: 'Logística Sierra Alta', rfc: 'YUS180619UY7', activo: true, grupo: 'Grupo Río', tipoEmpresa: 'Intermediaria', cuentas: [], montos: {} },
  { codigo: 'EMP-00005', tipo: 'empresa', nombre: 'Comercializadora', rfc: 'JYD110604Y15', activo: true, grupo: 'Grupo Río', tipoEmpresa: 'Pagadora', cuentas: [cta('BBVA', '012580421896427104', 133400)], montos: { ingresos: 320000, egresos: 98000, comisionRetenida: 4800 } },
  { codigo: 'EMP-00041', tipo: 'empresa', nombre: 'ADMINISTRACION Y FINANZAS LUMEN, S.A. DE C.V.', rfc: 'BXJ2512232S7', activo: true, grupo: 'Grupo Río', tipoEmpresa: 'Receptora', cuentas: [cta('Banorte', '072580893427474110', 64000)], montos: { ingresos: 612034.41, egresos: 230693.44, comisionRetenida: 91805.16 } },
  { codigo: 'EMP-00030', tipo: 'empresa', nombre: 'ADMINISTRADORA DE PROFESIONISTAS ORIÓN, S.C.', rfc: 'EFZ220320CV4', activo: true, grupo: 'Grupo Río', tipoEmpresa: 'Pagadora', cuentas: [], montos: {} },
  { codigo: 'EMP-00031', tipo: 'empresa', nombre: 'ACABADOS Y MANTENIMIENTO SIERRA, S.A. DE C.V.', rfc: 'KAF230109EZ5', limites: { operacion: 60000, mensual: 250000 }, trasladosA: ['EMP-00103', 'EMP-00106', 'EMP-00107'], comisionistasEmpresa: [{ codigo: 'COM-00070', comision: 1.5 }, { codigo: 'COM-00091', comision: 0.75 }], bloquearComisionTraslado: true, activo: true, grupo: 'GRUPO MTY', tipoEmpresa: 'Receptora', direccion: 'AV. DE LOS PINOS, EXT. 210, INT. 4B, COL. JARDINES', ciudad: 'MONTERREY', estado: 'NUEVO LEON', cp: '64010', regimen: '601 - General de Ley Personas Morales', cuentas: [{ ...cta('SANTANDER', '014580934620907204', 153823.09), alias: 'SANTANDER MXN', moneda: 'MXN' }, { ...cta('AFIRME', '062580319504721076'), alias: 'AFIRME MXN', moneda: 'MXN', activa: false }, { ...cta('Citibanamex', '002130579039746190'), moneda: 'MXN', activa: false }], montos: { ingresos: 193650.68, egresos: 39827.59, comisionRetenida: 153823.09 } },
  { codigo: 'EMP-00101', tipo: 'empresa', nombre: 'DISEÑO & PUBLICIDAD ORIENTE, S.A. DE C.V.', rfc: 'KLC211205ND3', activo: true, grupo: 'GRUPO MTY', tipoEmpresa: 'Intermediaria', cuentas: [], montos: {} },
  { codigo: 'EMP-00102', tipo: 'empresa', nombre: 'DESARROLLADORA INMOBILIARIA KDM, S.A. DE C.V.', rfc: 'UMD220415YC7', activo: true, grupo: 'GRUPO MTY', tipoEmpresa: 'Intermediaria', cuentas: [], montos: {} },
  { codigo: 'EMP-00103', tipo: 'empresa', nombre: 'CONSORCIO PLATINO, COBRANZA Y MAS, S.A. DE C.V.', rfc: 'BWX230705SC2', activo: true, grupo: 'GRUPO MTY', tipoEmpresa: 'Intermediaria', cuentas: [], montos: {} },
  { codigo: 'EMP-00104', tipo: 'empresa', nombre: 'BF CYC ASESORES, S.A. DE C.V.', rfc: 'AGX2405199M5', activo: true, grupo: 'GRUPO MTY', tipoEmpresa: 'Intermediaria', cuentas: [], montos: {} },
  { codigo: 'EMP-00105', tipo: 'empresa', nombre: 'ELARA CONSTRUCCIONES, S.A. DE C.V.', rfc: 'ZTB250406CL8', activo: true, grupo: 'GRUPO MTY', tipoEmpresa: 'Intermediaria', cuentas: [], montos: {} },
  { codigo: 'EMP-00106', tipo: 'empresa', nombre: 'ALMACENES INDUSTRIALES VEGA, S.A. DE C.V.', rfc: 'KPZ2608042V0', limites: { mensual: 70000 }, activo: true, grupo: 'GRUPO MTY', tipoEmpresa: 'Intermediaria', cuentas: [], montos: {} },
  { codigo: 'EMP-00107', tipo: 'empresa', nombre: 'PUNTO MEET LOGISTICS, S.A. DE C.V.', rfc: 'UAA270303T36', limites: { mensual: 35000, anual: 1200000 }, activo: true, grupo: 'GRUPO MTY', tipoEmpresa: 'Intermediaria', cuentas: [], montos: {} },
  { codigo: 'EMP-00108', tipo: 'empresa', nombre: 'COMERCIALIZADORA MOVIL Q7, S.A. DE C.V.', rfc: 'XJV2812136L1', activo: true, grupo: 'GRUPO MTY', tipoEmpresa: 'Intermediaria', cuentas: [], montos: {} },
  { codigo: 'EMP-00109', tipo: 'empresa', nombre: 'COMERCIALIZADORA ACERIA, S.A. DE C.V.', rfc: 'TVL290501JT4', activo: true, grupo: 'GRUPO MTY', tipoEmpresa: 'Intermediaria', cuentas: [], montos: {} },
  { codigo: 'EMP-00056', tipo: 'empresa', nombre: 'ACEROS PERFILES ORIENTE, S.A. DE C.V.', rfc: 'SUP230713HJ4', activo: true, grupo: 'GRUPO MTY', tipoEmpresa: 'Receptora', cuentas: [cta('Santander', '014580583790155010', 88000)], montos: { ingresos: 350000, egresos: 150000, comisionRetenida: 52500 } },
  { codigo: 'EMP-00062', tipo: 'empresa', nombre: 'Grupo Industrial Vértice', rfc: 'YEX091110V75', activo: true, grupo: 'Grupo Vértice', tipoEmpresa: 'Receptora', contacto: { nombre: 'Andrea Vela', email: 'avela@vertice.mx', telefono: '81 3000 4000' }, cuentas: [cta('HSBC', '021580010176730683', 41000)], montos: { ingresos: 0, egresos: 0, comisionRetenida: 0 } },
  { codigo: 'EMP-00063', tipo: 'empresa', nombre: 'Comercializadora Nébula', rfc: 'XMC160906ML8', activo: true, grupo: 'Grupo Vértice', tipoEmpresa: 'Pagadora', cuentas: [], montos: {} },
  { codigo: 'EMP-00070', tipo: 'empresa', nombre: 'Servicios Integrales Altamar', rfc: 'PBP140307UW1', activo: true, grupo: 'Grupo Altamar', tipoEmpresa: 'Receptora', cuentas: [cta('Banamex', '002580006893480757', 19500)], montos: { ingresos: 0, egresos: 0, comisionRetenida: 0 } },
  { codigo: 'EMP-00071', tipo: 'empresa', nombre: 'Consultores Pacífico', rfc: 'LYM171212FM0', activo: true, grupo: 'Grupo Altamar', tipoEmpresa: 'Intermediaria', cuentas: [], montos: {} },
  { codigo: 'EMP-00080', tipo: 'empresa', nombre: 'DISTRIBUIDORA PENINSULAR MAYAB, S.A. DE C.V.', rfc: 'TCD2110111K1', activo: true, grupo: 'GRUPO MAYAB', tipoEmpresa: 'Receptora', cuentas: [], montos: { ingresos: 0, egresos: 0, comisionRetenida: 0 } },
  { codigo: 'EMP-00085', tipo: 'empresa', nombre: 'SERVICIOS CORPORATIVOS DALIA, S.C.', rfc: 'WXS190714YZ3', activo: true, grupo: 'GRUPO DALIA', tipoEmpresa: 'Pagadora', cuentas: [], montos: {} },
  { codigo: 'EMP-00090', tipo: 'empresa', nombre: 'Inmobiliaria Bahía Azul', rfc: 'TVW1302056E5', activo: false, grupo: 'Grupo Altamar', tipoEmpresa: 'Pagadora', cuentas: [], montos: {} },

  // ----- Proveedores -----
  { codigo: 'PRV-00017', tipo: 'proveedor', nombre: 'PAGOEFE SAPI', activo: true, cargos: { comision: 0.6, comisionIva: true, costoTarjeta: 100, destinoDispersion: true, tramos: [{ hasta: 5000000, comision: 1 }, { comision: 0.8 }], tramosIva: true }, cuentas: [cta('STP', '646180160974560939', 0, 'PAGOEFE SAPI')], movimientos: 0, montos: {} },
  { codigo: 'PRV-00018', tipo: 'proveedor', nombre: 'FINANCIAMIENTO PARA PROGRESO Y DESARROLLO, S.A. DE C.V.', rfc: 'CJM081212XZ0', activo: true, cuentas: [cta('ASTRA', '652180412697961104', 0, 'Financiamiento para Bienestar')], movimientos: 0, montos: {} },
  { codigo: 'PRV-00013', tipo: 'proveedor', nombre: 'KUSPIT', activo: true, contacto: { nombre: '', email: 'clientes@kuspit.com', telefono: '8001109090' }, cuentas: [], movimientos: 0, montos: {} },
  { codigo: 'PRV-00019', tipo: 'proveedor', nombre: 'MERCANOR, S.C. DE A.P. DE R.L. DE C.V.', rfc: 'JYF230310JS0', activo: true, cuentas: [cta('AFIRME', '062580293838596873', 0, 'Líder de Ahorro')], movimientos: 0, montos: {} },
  { codigo: 'PRV-00001', tipo: 'proveedor', nombre: 'MEXVALOR', activo: true, cuentas: [cta('BANCO S3', '000580582658395451', 0, 'Concentradora'), cta('BANCO S3', '000580954498379566', 0, 'Fiscal')], movimientos: 0, montos: {} },
  { codigo: 'PRV-00021', tipo: 'proveedor', nombre: 'Distribuidora El Faro', rfc: 'VBB1607176C8', activo: true, contacto: { nombre: 'Óscar Medina', email: 'omedina@elfaro.mx', telefono: '81 4000 5000' }, cuentas: [cta('Banorte', '072580396439527523', 0)], movimientos: 0, montos: {} },
  { codigo: 'PRV-00022', tipo: 'proveedor', nombre: 'Suministros Delta', rfc: 'TRT190913NR8', activo: true, cuentas: [cta('BBVA', '012580138013137201', 0)], movimientos: 0, montos: {} },
  { codigo: 'PRV-00023', tipo: 'proveedor', nombre: 'Abastecedora del Bajío', rfc: 'PTR200314JX5', activo: true, cuentas: [], movimientos: 0, montos: {} },
  { codigo: 'PRV-00024', tipo: 'proveedor', nombre: 'Materiales Cumbre', rfc: 'VLV1808211K0', activo: false, cuentas: [], movimientos: 0, montos: {} },

  // ----- Sindicatos -----
  { codigo: 'SIN-09001', tipo: 'sindicato', nombre: 'SINDICATO DE PRUEBA', activo: true, empresas: ['EMP-00001', 'EMP-00031', 'EMP-00041'], cuentas: [cta('Santander', '014580000000003333')], montos: {} },
  { codigo: 'SIN-00001', tipo: 'sindicato', nombre: 'SINDICATO 0216', activo: true, cuentas: [cta('Banorte', '072580016459702556')], montos: {} },
  { codigo: 'SIN-00017', tipo: 'sindicato', nombre: 'SINDICATO 0232', activo: true, empresas: ['EMP-00002', 'EMP-00030'], cuentas: [cta('AFIRME', '062580600745880003')], montos: { ingresos: 163448.27, egresos: 163448.27 } },
  { codigo: 'SIN-00010', tipo: 'sindicato', nombre: 'SINDICATO 0672', activo: true, empresas: ['EMP-00103', 'EMP-00104'], cuentas: [cta('Banorte', '072580938575008571')], montos: { ingresos: 172241.38, egresos: 86120.69 } },
  { codigo: 'SIN-00022', tipo: 'sindicato', nombre: 'SINDICATO 0766', activo: true, cuentas: [cta('Banorte', '072580819705624284')], montos: {} },
  { codigo: 'SIN-00020', tipo: 'sindicato', nombre: 'SINDICATO 0850', activo: true, cuentas: [cta('Banorte', '072580473404973342')], montos: {} },
  { codigo: 'SIN-00009', tipo: 'sindicato', nombre: 'SINDICATO 4660', activo: true, cuentas: [cta('Banorte', '072580275872411427')], montos: { ingresos: 1298.7 } },
  { codigo: 'SIN-00015', tipo: 'sindicato', nombre: 'SINDICATO 4754', activo: true, cuentas: [cta('Banorte', '072580845801606659')], montos: { ingresos: 66323.28 } },
  // Resguardador de efectivos en Configuración (en NORIA aparece como RESGUARDO SALDO CLIENTES)
  { codigo: 'SIN-00032', tipo: 'sindicato', nombre: 'SINDICATO 4932', activo: true, cuentas: [cta('Banorte', '072580724040228414')], montos: {} },
  { codigo: 'SIN-00030', tipo: 'sindicato', nombre: 'Sindicato Unión Obrera del Norte', rfc: 'RCH9504118H3', activo: true, empresas: ['EMP-00056', 'EMP-00101', 'EMP-00102'], representante: 'Armando Treviño', contacto: { nombre: 'Secretaría de Finanzas', email: 'finanzas@uonorte.org', telefono: '81 5000 6000' }, cuentas: [cta('Banamex', '002580289937917084')], montos: { ingresos: 170184.31 } },
  { codigo: 'SIN-00031', tipo: 'sindicato', nombre: 'Sindicato de Trabajadores Vértice', activo: true, cuentas: [], montos: {} },
  { codigo: 'SIN-00005', tipo: 'sindicato', nombre: 'SINDICATO 0105', activo: false, cuentas: [], montos: {} },

  // ----- Comisionistas -----
  { codigo: 'COM-00088', tipo: 'comisionista', nombre: 'A LEONEL ROJAS', activo: true, cuentas: [cta('EVERCORE', '659580227110177409')], numPagos: 0, montos: { saldoFavor: 180 } },
  { codigo: 'COM-00070', tipo: 'comisionista', nombre: 'OMAR CASTAÑEDA', activo: true, cuentas: [], numPagos: 0, montos: {} },
  { codigo: 'COM-00091', tipo: 'comisionista', nombre: 'MATEO ISRAEL VARGAS LUNA', activo: true, cuentas: [], numPagos: 0, montos: {} },
  { codigo: 'COM-00096', tipo: 'comisionista', nombre: 'DIEGO ANDRES SOLIS MEDINA', activo: true, cuentas: [], numPagos: 0, montos: {} },
  { codigo: 'COM-00101', tipo: 'comisionista', nombre: 'ANA SOFIA', activo: true, cuentas: [cta('NU', '638180376597740174')], numPagos: 0, montos: {} },
  { codigo: 'COM-00103', tipo: 'comisionista', nombre: 'FABIOLA PACHECO', activo: true, cuentas: [cta('Banorte', '072580426271933795')], numPagos: 0, montos: {} },
  { codigo: 'COM-00057', tipo: 'comisionista', nombre: 'KARLA SALAS', activo: true, cuentas: [], numPagos: 0, montos: {} },
  { codigo: 'COM-00060', tipo: 'comisionista', nombre: 'HUGO MEDRANO', activo: true, cuentas: [cta('Banamex', '002580031340342520'), cta('Banamex', '002580413864937165')], numPagos: 0, montos: {} },
  { codigo: 'COM-00046', tipo: 'comisionista', nombre: 'IVAN ROBLES', activo: true, cuentas: [], numPagos: 0, montos: {} },
  { codigo: 'COM-00110', tipo: 'comisionista', nombre: 'TOMAS ESQUIVEL', rfc: 'WJBV850324JN0', activo: true, contacto: { nombre: '', email: 'tesquivel@correo.mx', telefono: '81 6000 7000' }, cuentas: [cta('BBVA', '012580230495983832')], numPagos: 3, montos: { pagos: 862.07 } },
  { codigo: 'COM-00012', tipo: 'comisionista', nombre: 'SAÚL DOMÍNGUEZ', activo: false, cuentas: [], numPagos: 0, montos: {} },
];

/** Bancos que se pueden elegir en las cuentas (los de NORIA más los que ya aparecen en el directorio). */
export const bancosDirectorio = ['ACTINVER', 'AFIRME', 'ASTRA', 'BANCO S3', 'Banamex', 'Banorte', 'BBVA', 'EVERCORE', 'HSBC', 'NU', 'Santander', 'Scotiabank', 'STP'];
