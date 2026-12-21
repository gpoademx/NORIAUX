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
  rfc?: string;
  activo: boolean;
  /** Empresas */
  grupo?: string;
  tipoEmpresa?: TipoEmpresa;
  /** Sindicatos */
  representante?: string;
  /** Comisionistas: porcentaje habitual y clientes que lleva */
  comision?: number;
  clientes?: string[];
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
  /** A qué intermediarias puede trasladar: sin valor = cualquiera del grupo; lista = sólo esas (códigos) */
  trasladosA?: string[];
  /** Comisionistas de la empresa y su porcentaje */
  comisionistasEmpresa?: { codigo: string; comision?: number }[];
  /** Bloquear comisiones de traslado: no se queda con la comisión de paso al mandar fondos a otra empresa */
  bloquearComisionTraslado?: boolean;
  documentos?: { id: string; nombre: string; tamano: number; fecha: string }[];
  cuentas: Cuenta[];
}

export interface Grupo {
  nombre: string;
  descripcion?: string;
  /** Comisión del grupo en %; null = "Variable" */
  comision: number | null;
  activo: boolean;
}

// ---------- Montos y cálculos ----------
export const monto = (c: Contraparte, m: Monto) => c.montos?.[m] ?? 0;
export const balance = (c: Contraparte) => monto(c, 'ingresos') - monto(c, 'egresos');
export const egresosProveedor = (c: Contraparte) => monto(c, 'fiscal') + monto(c, 'concentradora');
export const pct = (n: number) => `${n.toLocaleString('es-MX', { maximumFractionDigits: 2 })} %`;
export const comisionGrupo = (g: Grupo) => (g.comision == null ? 'Variable' : pct(g.comision));
/** "Con transacciones": tiene algún monto, movimiento o pago */
export const conTransacciones = (c: Contraparte) => Object.values(c.montos ?? {}).some((v) => v) || !!c.movimientos || !!c.numPagos;

const suma = (l: Contraparte[], f: (c: Contraparte) => number) => l.reduce((a, c) => a + f(c), 0);
const n = (x: number, s: string, p: string) => `${x} ${x === 1 ? s : p}`;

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
    { clave: 'plan', titulo: 'Plan de comisión', valor: (c) => (c.comision != null ? `${pct(c.comision)} · ${n(c.clientes?.length ?? 0, 'cliente', 'clientes')}` : '') },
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
  { nombre: 'Grupo Río', descripcion: 'Grupo principal: sus órdenes se ejecutan sin cambio de grupo.', comision: 1.5, activo: true },
  { nombre: 'Grupo Vértice', comision: 1.5, activo: true },
  { nombre: 'Grupo Altamar', comision: 1.5, activo: true },
  { nombre: 'GRUPO MTY', comision: 1.5, activo: true },
  { nombre: 'GRUPO DAN', comision: 1.5, activo: true },
  { nombre: 'GRUPO DEN', comision: null, activo: true },
  { nombre: 'GRUPO YUCAM', comision: 1.5, activo: true },
  { nombre: 'QA SFF-220 destino 91B01827', comision: 0, activo: false },
  { nombre: 'QA SFF-220 origen 91B01827', comision: 0, activo: false },
];

const cta = (banco: string, clabe: string, saldo = 0, titular?: string): Cuenta => ({ banco, clabe, saldo, titular });

export const contrapartesDirectorio: Contraparte[] = [
  // ----- Empresas -----
  { codigo: 'EMP-00001', tipo: 'empresa', nombre: 'Grupo Río', rfc: 'GRI100315AB2', activo: true, grupo: 'Grupo Río', tipoEmpresa: 'Receptora', contacto: { nombre: 'Tesorería Grupo Río', email: 'tesoreria@gruporio.mx', telefono: '81 1000 2000' }, cuentas: [cta('BBVA', '012580001000200030', 245000), cta('Banorte', '072580001000200031', 81200)], montos: { ingresos: 1250000, egresos: 610000, comisionRetenida: 18750 } },
  { codigo: 'EMP-00002', tipo: 'empresa', nombre: 'Merek Constructora', rfc: 'MCO120604KL8', activo: true, grupo: 'Grupo Río', tipoEmpresa: 'Pagadora', cuentas: [cta('Santander', '014580002000300040', 52000)], montos: { ingresos: 480000, egresos: 215000, comisionRetenida: 7200 } },
  { codigo: 'EMP-00003', tipo: 'empresa', nombre: 'Kuspit', rfc: 'KUS150921PQ3', activo: true, grupo: 'Grupo Río', tipoEmpresa: 'Intermediaria', cuentas: [cta('ACTINVER', '133580003000400050')], montos: {} },
  { codigo: 'EMP-00004', tipo: 'empresa', nombre: 'Logística Sierra Alta', rfc: 'LSA180212RT5', activo: true, grupo: 'Grupo Río', tipoEmpresa: 'Intermediaria', cuentas: [], montos: {} },
  { codigo: 'EMP-00005', tipo: 'empresa', nombre: 'Comercializadora', rfc: 'COM110707HJ1', activo: true, grupo: 'Grupo Río', tipoEmpresa: 'Pagadora', cuentas: [cta('BBVA', '012580005000600070', 133400)], montos: { ingresos: 320000, egresos: 98000, comisionRetenida: 4800 } },
  { codigo: 'EMP-00041', tipo: 'empresa', nombre: 'ADMINISTRACION Y FINANZAS ICF, S.A. DE C.V.', rfc: 'AFI2502243K9', activo: true, grupo: 'Grupo Río', tipoEmpresa: 'Receptora', cuentas: [cta('Banorte', '072580004100200030', 64000)], montos: { ingresos: 612034.41, egresos: 230693.44, comisionRetenida: 91805.16 } },
  { codigo: 'EMP-00030', tipo: 'empresa', nombre: 'ADMINISTRADORA DE PROFESIONISTAS INTELIGENTES, S.C.', rfc: 'API220412D51', activo: true, grupo: 'Grupo Río', tipoEmpresa: 'Pagadora', cuentas: [], montos: {} },
  { codigo: 'EMP-00031', tipo: 'empresa', nombre: 'ACABADOS Y MANTENIMIENTO MTY, S.A. DE C.V.', rfc: 'AMM2307108J7', activo: true, grupo: 'GRUPO MTY', tipoEmpresa: 'Receptora', direccion: 'AV. FUNDIDORA, EXT. 501, INT. 35A, COL. OBRERA', ciudad: 'MONTERREY', estado: 'NUEVO LEON', cp: '64010', regimen: '601 - General de Ley Personas Morales', cuentas: [{ ...cta('SANTANDER', '014580655101468907', 153823.09), alias: 'SANTANDER MXN', moneda: 'MXN' }, { ...cta('AFIRME', '062580001951203662'), alias: 'AFIRME MXN', moneda: 'MXN', activa: false }, { ...cta('Citibanamex', '002130912830192830'), moneda: 'MXN', activa: false }], montos: { ingresos: 193650.68, egresos: 39827.59, comisionRetenida: 153823.09 } },
  { codigo: 'EMP-00101', tipo: 'empresa', nombre: 'DISEÑO & PUBLICIDAD MTY, S.A. DE C.V.', rfc: 'DPM210115A0K', activo: true, grupo: 'GRUPO MTY', tipoEmpresa: 'Intermediaria', cuentas: [], montos: {} },
  { codigo: 'EMP-00102', tipo: 'empresa', nombre: 'DESARROLLADORA INMOBILIARIA XDP, S.A. DE C.V.', rfc: 'DIX220215B1L', activo: true, grupo: 'GRUPO MTY', tipoEmpresa: 'Intermediaria', cuentas: [], montos: {} },
  { codigo: 'EMP-00103', tipo: 'empresa', nombre: 'CONSORCIO PLANTINUM, COBRANZA Y MAS, S.A. DE C.V.', rfc: 'CPC230315C2M', activo: true, grupo: 'GRUPO MTY', tipoEmpresa: 'Intermediaria', cuentas: [], montos: {} },
  { codigo: 'EMP-00104', tipo: 'empresa', nombre: 'BF C&C CONSULTING, S.A. DE C.V.', rfc: 'BCC240115D3N', activo: true, grupo: 'GRUPO MTY', tipoEmpresa: 'Intermediaria', cuentas: [], montos: {} },
  { codigo: 'EMP-00105', tipo: 'empresa', nombre: 'ELDAK CONSTRUCCIONES, S.A. DE C.V.', rfc: 'ECO250215E4O', activo: true, grupo: 'GRUPO MTY', tipoEmpresa: 'Intermediaria', cuentas: [], montos: {} },
  { codigo: 'EMP-00106', tipo: 'empresa', nombre: 'ALMACENES INDUSTRIALES VINAYAK, S.A. DE C.V.', rfc: 'AIV260315F5P', activo: true, grupo: 'GRUPO MTY', tipoEmpresa: 'Intermediaria', cuentas: [], montos: {} },
  { codigo: 'EMP-00107', tipo: 'empresa', nombre: 'MTY MEET LOGISTICS, S.A. DE C.V.', rfc: 'MML270115G6Q', activo: true, grupo: 'GRUPO MTY', tipoEmpresa: 'Intermediaria', cuentas: [], montos: {} },
  { codigo: 'EMP-00108', tipo: 'empresa', nombre: 'COMERCIALIZADORA MOBILE P21, S.A. DE C.V.', rfc: 'CMP280215H7R', activo: true, grupo: 'GRUPO MTY', tipoEmpresa: 'Intermediaria', cuentas: [], montos: {} },
  { codigo: 'EMP-00109', tipo: 'empresa', nombre: 'COMERCIALIZADORA ACEMTY, S.A. DE C.V.', rfc: 'CAC290315I8S', activo: true, grupo: 'GRUPO MTY', tipoEmpresa: 'Intermediaria', cuentas: [], montos: {} },
  { codigo: 'EMP-00056', tipo: 'empresa', nombre: 'ACEROS PERFILES MTY, S.A. DE C.V.', rfc: 'APM230117HJA', activo: true, grupo: 'GRUPO MTY', tipoEmpresa: 'Receptora', cuentas: [cta('Santander', '014580005600200030', 88000)], montos: { ingresos: 350000, egresos: 150000, comisionRetenida: 52500 } },
  { codigo: 'EMP-00062', tipo: 'empresa', nombre: 'Grupo Industrial Vértice', rfc: 'GIV090118MN4', activo: true, grupo: 'Grupo Vértice', tipoEmpresa: 'Receptora', contacto: { nombre: 'Andrea Vela', email: 'avela@vertice.mx', telefono: '81 3000 4000' }, cuentas: [cta('HSBC', '021580006000700080', 41000)], montos: { ingresos: 0, egresos: 0, comisionRetenida: 0 } },
  { codigo: 'EMP-00063', tipo: 'empresa', nombre: 'Comercializadora Nébula', rfc: 'CNE160330ZX9', activo: true, grupo: 'Grupo Vértice', tipoEmpresa: 'Pagadora', cuentas: [], montos: {} },
  { codigo: 'EMP-00070', tipo: 'empresa', nombre: 'Servicios Integrales Altamar', rfc: 'SIA140506WE7', activo: true, grupo: 'Grupo Altamar', tipoEmpresa: 'Receptora', cuentas: [cta('Banamex', '002580008000900010', 19500)], montos: { ingresos: 0, egresos: 0, comisionRetenida: 0 } },
  { codigo: 'EMP-00071', tipo: 'empresa', nombre: 'Consultores Pacífico', rfc: 'CPA170822TY6', activo: true, grupo: 'Grupo Altamar', tipoEmpresa: 'Intermediaria', cuentas: [], montos: {} },
  { codigo: 'EMP-00080', tipo: 'empresa', nombre: 'DISTRIBUIDORA PENINSULAR YUCAM, S.A. DE C.V.', rfc: 'DPY210604KL2', activo: true, grupo: 'GRUPO YUCAM', tipoEmpresa: 'Receptora', cuentas: [], montos: { ingresos: 0, egresos: 0, comisionRetenida: 0 } },
  { codigo: 'EMP-00085', tipo: 'empresa', nombre: 'SERVICIOS CORPORATIVOS DAN, S.C.', rfc: 'SCD190312PO1', activo: true, grupo: 'GRUPO DAN', tipoEmpresa: 'Pagadora', cuentas: [], montos: {} },
  { codigo: 'EMP-00090', tipo: 'empresa', nombre: 'Inmobiliaria Bahía Azul', rfc: 'IBA130415UI2', activo: false, grupo: 'Grupo Altamar', tipoEmpresa: 'Pagadora', cuentas: [], montos: {} },

  // ----- Proveedores -----
  { codigo: 'PRV-00017', tipo: 'proveedor', nombre: 'EFEVOO PAY SAPI', activo: true, cuentas: [cta('STP', '646180001700000017', 0, 'EFEVOO PAY SAPI')], movimientos: 0, montos: {} },
  { codigo: 'PRV-00018', tipo: 'proveedor', nombre: 'FINANCIAMIENTO PARA BIENESTAR Y DESARROLLO, S.A. DE C.V.', rfc: 'FBD080815T64', activo: true, cuentas: [cta('ASEA', '652180001800000018', 0, 'Financiamiento para Bienestar')], movimientos: 0, montos: {} },
  { codigo: 'PRV-00013', tipo: 'proveedor', nombre: 'KUSPIT', activo: true, contacto: { nombre: '', email: 'clientes@kuspit.com', telefono: '8001109090' }, cuentas: [], movimientos: 0, montos: {} },
  { codigo: 'PRV-00019', tipo: 'proveedor', nombre: 'MERENL, S.C. DE A.P. DE R.L. DE C.V.', rfc: 'MER2310275E0', activo: true, cuentas: [cta('AFIRME', '062580001900000019', 0, 'Líder de Ahorro')], movimientos: 0, montos: {} },
  { codigo: 'PRV-00001', tipo: 'proveedor', nombre: 'MEXVATRA', activo: true, cuentas: [cta('BANCO S3', '000580000100000001', 0, 'Concentradora'), cta('BANCO S3', '000580000100000002', 0, 'Fiscal')], movimientos: 0, montos: {} },
  { codigo: 'PRV-00021', tipo: 'proveedor', nombre: 'Distribuidora El Faro', rfc: 'DFA160425PL8', activo: true, contacto: { nombre: 'Óscar Medina', email: 'omedina@elfaro.mx', telefono: '81 4000 5000' }, cuentas: [cta('Banorte', '072580009100200030', 0)], movimientos: 0, montos: {} },
  { codigo: 'PRV-00022', tipo: 'proveedor', nombre: 'Suministros Delta', rfc: 'SDE190703AS1', activo: true, cuentas: [cta('BBVA', '012580009200300040', 0)], movimientos: 0, montos: {} },
  { codigo: 'PRV-00023', tipo: 'proveedor', nombre: 'Abastecedora del Bajío', rfc: 'ABA200110DF4', activo: true, cuentas: [], movimientos: 0, montos: {} },
  { codigo: 'PRV-00024', tipo: 'proveedor', nombre: 'Materiales Cumbre', rfc: 'MCU180928GH3', activo: false, cuentas: [], movimientos: 0, montos: {} },

  // ----- Sindicatos -----
  { codigo: 'SIN-00001', tipo: 'sindicato', nombre: 'SINDICATO 0216', activo: true, cuentas: [cta('Banorte', '072580000100000216')], montos: {} },
  { codigo: 'SIN-00017', tipo: 'sindicato', nombre: 'SINDICATO 0232', activo: true, cuentas: [cta('AFIRME', '062580001700000232')], montos: { ingresos: 163448.27, egresos: 163448.27 } },
  { codigo: 'SIN-00010', tipo: 'sindicato', nombre: 'SINDICATO 0672', activo: true, cuentas: [cta('Banorte', '072580001000000672')], montos: { ingresos: 172241.38, egresos: 86120.69 } },
  { codigo: 'SIN-00022', tipo: 'sindicato', nombre: 'SINDICATO 0766', activo: true, cuentas: [cta('Banorte', '072580002200000766')], montos: {} },
  { codigo: 'SIN-00020', tipo: 'sindicato', nombre: 'SINDICATO 0850', activo: true, cuentas: [cta('Banorte', '072580002000000850')], montos: {} },
  { codigo: 'SIN-00009', tipo: 'sindicato', nombre: 'SINDICATO 4660', activo: true, cuentas: [cta('Banorte', '072580000900004660')], montos: { ingresos: 1298.7 } },
  { codigo: 'SIN-00015', tipo: 'sindicato', nombre: 'SINDICATO 4754', activo: true, cuentas: [cta('Banorte', '072580001500004754')], montos: { ingresos: 66323.28 } },
  // Resguardador de efectivos en Configuración (en NORIA aparece como RESGUARDO SALDO CLIENTES)
  { codigo: 'SIN-00032', tipo: 'sindicato', nombre: 'SINDICATO 4932', activo: true, cuentas: [cta('Banorte', '072580003200004932')], montos: {} },
  { codigo: 'SIN-00030', tipo: 'sindicato', nombre: 'Sindicato Unión Obrera del Norte', rfc: 'SUO950612LZ5', activo: true, representante: 'Armando Treviño', contacto: { nombre: 'Secretaría de Finanzas', email: 'finanzas@uonorte.org', telefono: '81 5000 6000' }, cuentas: [cta('Banamex', '002580009500600070')], montos: { ingresos: 170184.31 } },
  { codigo: 'SIN-00031', tipo: 'sindicato', nombre: 'Sindicato de Trabajadores Vértice', activo: true, cuentas: [], montos: {} },
  { codigo: 'SIN-00005', tipo: 'sindicato', nombre: 'SINDICATO 0105', activo: false, cuentas: [], montos: {} },

  // ----- Comisionistas -----
  { codigo: 'COM-00088', tipo: 'comisionista', nombre: 'A FRANK ALDAPE', activo: true, cuentas: [cta('EVERCORE', '659580008800000088')], numPagos: 0, montos: { saldoFavor: 180 } },
  { codigo: 'COM-00070', tipo: 'comisionista', nombre: 'ADRIAN GONZALEZ', activo: true, cuentas: [], numPagos: 0, montos: {} },
  { codigo: 'COM-00091', tipo: 'comisionista', nombre: 'ALAN JAASIEL CORONADO CRUZ', activo: true, cuentas: [], numPagos: 0, montos: {} },
  { codigo: 'COM-00096', tipo: 'comisionista', nombre: 'ALEJANDRO ANDRES JUAREZ CANTU', activo: true, cuentas: [], numPagos: 0, montos: {} },
  { codigo: 'COM-00101', tipo: 'comisionista', nombre: 'ANA IRENE', activo: true, cuentas: [cta('NU', '638180010100000101')], numPagos: 0, montos: {} },
  { codigo: 'COM-00103', tipo: 'comisionista', nombre: 'ANGELA RODRIGUEZ', activo: true, cuentas: [cta('Banorte', '072580010300000103')], numPagos: 0, montos: {} },
  { codigo: 'COM-00057', tipo: 'comisionista', nombre: 'ARELY SALAZA', activo: true, cuentas: [], numPagos: 0, montos: {} },
  { codigo: 'COM-00060', tipo: 'comisionista', nombre: 'ARTURO DIAZ', activo: true, cuentas: [cta('Banamex', '002580006000000060'), cta('Banamex', '002580006000000061')], numPagos: 0, montos: {} },
  { codigo: 'COM-00046', tipo: 'comisionista', nombre: 'BARI LERMA', activo: true, cuentas: [], numPagos: 0, montos: {} },
  { codigo: 'COM-00110', tipo: 'comisionista', nombre: 'ZHABDIEL CANTU', rfc: 'CAZH850312AB1', activo: true, comision: 1, clientes: ['360 CONFORT', 'A.C. POLLO NORESTE'], contacto: { nombre: '', email: 'zcantu@correo.mx', telefono: '81 6000 7000' }, cuentas: [cta('BBVA', '012580009700800090')], numPagos: 3, montos: { pagos: 862.07 } },
  { codigo: 'COM-00012', tipo: 'comisionista', nombre: 'RUBÉN SEPÚLVEDA', activo: false, cuentas: [], numPagos: 0, montos: {} },
];

/** Bancos que se pueden elegir en las cuentas (los de NORIA más los que ya aparecen en el directorio). */
export const bancosDirectorio = ['ACTINVER', 'AFIRME', 'ASEA', 'BANCO S3', 'Banamex', 'Banorte', 'BBVA', 'EVERCORE', 'HSBC', 'NU', 'Santander', 'Scotiabank', 'STP'];
