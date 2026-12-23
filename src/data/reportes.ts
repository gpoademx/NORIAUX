/**
 * Reportes · Órdenes. Datos de ejemplo hasta que exista la base de datos.
 *
 * De NORIA (captura del 21/12/2026):
 * - 97 órdenes, 41 canceladas o rechazadas (los montos y la gráfica las excluyen; la tabla las lista).
 * - Los 8 totales: ingresado $3,980,368.90, com. global $160,412.08, com. empresa $127,199.70,
 *   com. comisionistas $32,844.96, com. adicionales $241,717.20, comisión de paso $8,097.86,
 *   dispersado al cliente $1,134,984.82, sin cuenta de origen $124,954.14.
 * - Las filas visibles de la tabla (13.13.13, 18.12.12, 78.03.98-CAN…, 00.00.06).
 * - La forma de la gráfica: movimiento en Oct, Nov (casi todo GRUPO MTY, luego RIO y DEN) y Dic 2026.
 * El resto de las órdenes es de ejemplo y se reparte para que los totales den lo mismo que NORIA.
 */

export type EstatusReporte = 'pendiente' | 'aprobada' | 'cancelado' | 'rechazada';
export type Moneda = 'MXN' | 'USD';
/** Opciones del filtro "Entrega" de NORIA */
export const entregas = ['Transferencia', 'Efectivo', 'Sindicato', 'Proveedor', 'Ninguna'] as const;
export type Entrega = (typeof entregas)[number];
export const textoEntrega: Record<Entrega, string> = { Transferencia: 'Transferencia', Efectivo: 'Entrega en efectivo', Sindicato: 'A través del sindicato', Proveedor: 'Pago a proveedor', Ninguna: 'Sin entrega' };

export interface OrdenReporte {
  orden: string;
  fecha: string;
  estatus: EstatusReporte;
  moneda: Moneda;
  /** Cliente que manda el dinero */
  origen: string;
  /** Empresa que lo recibe */
  destino: string;
  grupo: string;
  ejecutivo: string;
  /** claves de colorEstrategia (data/inicio.ts) */
  estrategias: string[];
  total: number;
  comGlobal: number;
  comEmpresa: number;
  comComisionistas: number;
  comAdicionales: number;
  comPaso: number;
  dispersado: number;
  sinCuentaOrigen: number;
  /** Utilidad corporativa y Retenciones: saltos del dinero por empresas; la comisión de paso se queda en la empresa destino */
  tramos?: Tramo[];
  /** Sindicato que interviene (órdenes con estrategia de sindicato o caja de ahorro) */
  sindicato?: string;
  /** Cómo se le entrega el dinero al cliente (filtro "Entrega" de NORIA) */
  entrega?: Entrega;
  /** Comisiones por comisionista: quién cobra comisión en la orden (el primero es el titular del plan) */
  comisionistas?: ComisionOrden[];
}
export interface Tramo {
  empresa: string;
  volumen: number;
  comision: number;
}
export interface ComisionOrden {
  nombre: string;
  bruto: number;
  descuentos: number;
  pagado: number;
}

export const estatusReporte: Record<EstatusReporte, { nombre: string; plural: string; chip: string; punto: string }> = {
  pendiente: { nombre: 'Pendiente', plural: 'Pendientes', chip: 'bg-warn/10 text-warn-fg', punto: 'text-warn' },
  aprobada: { nombre: 'Aprobada', plural: 'Aprobadas', chip: 'bg-ok/10 text-ok-fg', punto: 'text-ok' },
  cancelado: { nombre: 'Cancelado', plural: 'Canceladas', chip: 'bg-white/[0.04] text-muted', punto: 'text-muted' },
  rechazada: { nombre: 'Rechazada', plural: 'Rechazadas', chip: 'bg-danger/10 text-danger-fg', punto: 'text-danger' },
};
/** Las que no cuentan en montos ni en la gráfica */
export const excluida = (o: OrdenReporte) => o.estatus === 'cancelado' || o.estatus === 'rechazada';

/** Los 8 indicadores de NORIA, en su orden. `punto`: clase del punto de color. */
export const indicadores = [
  { clave: 'total', nombre: 'Total ingresado', punto: 'bg-brand' },
  { clave: 'comGlobal', nombre: 'Com. global', punto: 'bg-ok' },
  { clave: 'comEmpresa', nombre: 'Com. empresa', punto: 'bg-violet-fg' },
  { clave: 'comComisionistas', nombre: 'Com. comisionistas', punto: 'bg-violet-line' },
  { clave: 'comAdicionales', nombre: 'Com. adicionales', punto: 'bg-warn' },
  { clave: 'comPaso', nombre: 'Comisión de paso', punto: 'bg-danger' },
  { clave: 'dispersado', nombre: 'Dispersado al cliente', punto: 'bg-sky' },
  { clave: 'sinCuentaOrigen', nombre: 'Sin cuenta de origen', punto: 'bg-s-caja' },
] as const;
export type Indicador = (typeof indicadores)[number]['clave'];

/**
 * Grupos de la gráfica, en orden fijo (el color sigue al grupo, nunca a su lugar).
 * Colores categóricos validados para el fondo oscuro (separación con daltonismo ≥ 10).
 */
export const gruposGrafica = [
  { nombre: 'GRUPO MTY', color: '#338ced' },
  { nombre: 'GRUPO RIO', color: '#e76624' },
  { nombre: 'GRUPO DENALI', color: '#00a888' },
  { nombre: 'GRUPO DALIA', color: '#d28e05' },
  { nombre: 'GRUPO MAYAB', color: '#e24d8b' },
];
export const colorOtros = '#5b6782';

// ---------- Filas que se ven en NORIA ----------
type Base = Omit<OrdenReporte, 'comEmpresa' | 'comComisionistas' | 'comAdicionales' | 'comPaso' | 'dispersado' | 'sinCuentaOrigen'> &
  Partial<OrdenReporte>;
/** Canceladas de diciembre: clientes, empresa y grupo (inactivo) que se dieron de baja */
const QA_CLIENTES = ['VIDRIERA LINARES', 'MUEBLES SAN PEDRO', 'LABORATORIOS CUMBRES', 'ENERGÍA SOLAR DEL NORTE', 'FERRETERA GARZA SADA', 'CASA MONTEMAYOR'];
const QA_EMP = 'SERVICIOS PRADERA, S.A. DE C.V.';
const QA_GRUPO = 'GRUPO ALBORADA';
const vistas: Base[] = [
  { orden: '11.11.11', fecha: '2026-12-21', estatus: 'aprobada', moneda: 'MXN', origen: 'A.C PLUMA CENTRIKA', destino: 'ACABADOS Y MANTENIMIENTO SIERRA, S.A. DE C.V.', grupo: 'GRUPO MTY', ejecutivo: 'Leonel Operación', estrategias: ['transferencia'], total: 3000, comGlobal: 80.91, comEmpresa: 80.91, comPaso: 19.4, entrega: 'Transferencia',
    tramos: [{ empresa: 'CONSORCIO PLATINO, COBRANZA Y MAS, S.A. DE C.V.', volumen: 2980.6, comision: 19.4 }, { empresa: 'SOLARIS SOLUCIONES, S.A. DE C.V.', volumen: 2961.2, comision: 0 }] },
  { orden: '13.13.13', fecha: '2026-12-21', estatus: 'pendiente', moneda: 'MXN', origen: 'DOBLE C DESARROLLOS', destino: 'ACEROS PERFILES ORIENTE, S.A. DE C.V.', grupo: 'GRUPO MTY', ejecutivo: 'Emilio Paredes', estrategias: ['transferencia'], total: 3000, comGlobal: 129.31 },
  { orden: '18.12.12', fecha: '2026-12-18', estatus: 'pendiente', moneda: 'MXN', origen: 'COMERCIAL GRUPO T…', destino: 'PUNTO MEET LOGISTICS, S.A. DE C.V.', grupo: 'GRUPO MTY', ejecutivo: 'Leonel Rojas', estrategias: ['sindicato'], total: 26981.05, comGlobal: 1124.21 },
  { orden: '78.03.98-CAN', fecha: '2026-12-18', estatus: 'cancelado', moneda: 'MXN', origen: 'CASA MONTEMAYOR', destino: 'NEREO COMERCIALIZADORA INDUSTRIAL, S.A. DE C.V.', grupo: 'GRUPO RIO', ejecutivo: 'Valentina Ortega', estrategias: ['caja'], total: 11600, comGlobal: 348 },
  { orden: '77.95.06-CAN', fecha: '2026-12-18', estatus: 'cancelado', moneda: 'MXN', origen: 'CASA MONTEMAYOR', destino: 'CONSTRUCTORA NEREO, S.A. DE C.V.', grupo: 'GRUPO RIO', ejecutivo: 'Valentina Ortega', estrategias: ['sofom'], total: 11600, comGlobal: 348 },
  ...['25.45.33', '21.27.11', '01.04.10', '82.26.13', '67.12.61'].map(
    (n, i): Base => ({ orden: `${n}-CAN`, fecha: '2026-12-18', estatus: 'cancelado', moneda: 'MXN', origen: QA_CLIENTES[i]!, destino: QA_EMP, grupo: QA_GRUPO, ejecutivo: 'Valentina Ortega', estrategias: [], total: 11600, comGlobal: 0 }),
  ),
  { orden: '00.00.06', fecha: '2026-12-17', estatus: 'aprobada', moneda: 'MXN', origen: 'A . C PLUMA NORESTE', destino: 'ALMACENES INDUSTRIALES VEGA, S.A. DE C.V.', grupo: 'GRUPO MTY', ejecutivo: 'Emilio Paredes', estrategias: ['transferencia'], total: 9000, comGlobal: 470.17, comEmpresa: 290.17, comComisionistas: 180, comPaso: 58.19,
    tramos: [{ empresa: 'TECH INNOVATION ORIENTE, S.A. DE C.V.', volumen: 8941.81, comision: 58.19 }],
    comisionistas: [{ nombre: 'A LEONEL ROJAS', bruto: 180, descuentos: 0, pagado: 0 }] },
  { orden: '00.10.01', fecha: '2026-12-17', estatus: 'pendiente', moneda: 'MXN', origen: 'A . C PLUMA NORESTE', destino: 'ALMACENES INDUSTRIALES VEGA, S.A. DE C.V.', grupo: 'GRUPO MTY', ejecutivo: 'Emilio Paredes', estrategias: ['transferencia'], total: 9000, comGlobal: 290.17 },
];

// ---------- Órdenes de ejemplo ----------
/** Generador fijo: siempre da las mismas órdenes */
function azar(semilla: number) {
  let s = semilla;
  return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
}
const r = azar(20261221);
const toma = <T>(l: T[]) => l[Math.floor(r() * l.length)];

const destinos: Record<string, string[]> = {
  'GRUPO MTY': ['ACEROS PERFILES ORIENTE, S.A. DE C.V.', 'PUNTO MEET LOGISTICS, S.A. DE C.V.', 'ALMACENES INDUSTRIALES VEGA, S.A. DE C.V.', 'ACABADOS Y MANTENIMIENTO SIERRA, S.A. DE C.V.'],
  'GRUPO RIO': ['NEREO COMERCIALIZADORA INDUSTRIAL, S.A. DE C.V.', 'CONSTRUCTORA NEREO, S.A. DE C.V.'],
  'GRUPO DENALI': ['ADMINISTRACION Y FINANZAS LUMEN, S.A. DE C.V.'],
  'GRUPO DALIA': ['FINANCIAMIENTO PARA PROGRESO Y DESARROLLO, S.A. DE C.V.'],
  'GRUPO MAYAB': ['DISTRIBUIDORA PENINSULAR MAYAB, S.A. DE C.V.'],
};
const clientes = ['DOBLE C DESARROLLOS', 'CONFORT TOTAL', 'A . C PLUMA NORESTE', 'COMERCIAL NORTEÑA', 'ACEROS DEL BAJÍO', 'AGRÍCOLA LOS NOGALES', 'ALIMENTOS SIERRA MADRE', 'BIOFARMA REGIOMONTANA', 'CASA MONTEMAYOR', 'CONSTRUCTORA PUENTE ALTO', 'GRUPO LOGÍSTICO ANÁHUAC', 'LABORATORIOS CUMBRES', 'MANUFACTURAS APODACA', 'TRANSPORTES DEL GOLFO'];
const ejecutivos = ['Emilio Paredes', 'Leonel Rojas', 'Valentina Ortega', 'Leonel Operación'];
const estrategias = ['transferencia', 'sindicato', 'caja', 'sofom', 'efectivo'];

/** Reparto de las activas de ejemplo: [mes, grupo, cuántas, peso de cada una] */
const reparto: [string, string, number, number][] = [
  ['2026-10', 'GRUPO MTY', 5, 1],
  ['2026-11', 'GRUPO MTY', 18, 4.4],
  ['2026-11', 'GRUPO RIO', 5, 2.6],
  ['2026-11', 'GRUPO DENALI', 2, 2.5],
  ['2026-11', 'GRUPO DALIA', 1, 0.6],
  ['2026-11', 'GRUPO MAYAB', 1, 0.5],
  ['2026-12', 'GRUPO MTY', 20, 0.11],
];
let folio = 100;
const nuevoFolio = () => {
  folio += 7 + Math.floor(r() * 40);
  const t = String(folio).padStart(6, '0');
  return `${t.slice(0, 2)}.${t.slice(2, 4)}.${t.slice(4)}`;
};
const ejemplo: (Base & { peso: number })[] = [];
for (const [mes, grupo, n, peso] of reparto) {
  for (let i = 0; i < n; i++) {
    const dia = mes === '2026-12' ? 1 + Math.floor(r() * 16) : 1 + Math.floor(r() * 28);
    ejemplo.push({
      orden: nuevoFolio(),
      fecha: `${mes}-${String(dia).padStart(2, '0')}`,
      estatus: mes === '2026-12' ? 'pendiente' : 'aprobada',
      moneda: 'MXN',
      origen: toma(clientes),
      destino: toma(destinos[grupo]),
      grupo,
      ejecutivo: toma(ejecutivos),
      estrategias: r() < 0.3 ? [toma(estrategias), toma(estrategias)].filter((e, j, l) => l.indexOf(e) === j) : [toma(estrategias)],
      total: 0,
      comGlobal: 0,
      peso: peso * (0.55 + r() * 0.9),
    });
  }
}
// Canceladas y rechazadas de ejemplo: hasta completar 41
const excluidasVistas = vistas.filter((v) => v.estatus === 'cancelado' || v.estatus === 'rechazada').length;
for (let i = 0; i < 41 - excluidasVistas; i++) {
  const qa = i < 22;
  const grupo = qa ? QA_GRUPO : toma(Object.keys(destinos));
  ejemplo.push({
    orden: `${nuevoFolio()}${qa || r() < 0.5 ? '-CAN' : ''}`,
    fecha: `2026-${qa ? '12' : toma(['10', '11', '12'])}-${String(1 + Math.floor(r() * 18)).padStart(2, '0')}`,
    estatus: qa || i % 3 ? 'cancelado' : 'rechazada',
    moneda: 'MXN',
    origen: qa ? QA_CLIENTES[Math.floor(r() * 0xfff) % QA_CLIENTES.length]! : toma(clientes),
    destino: qa ? QA_EMP : toma(destinos[grupo]),
    grupo,
    ejecutivo: toma(ejecutivos),
    estrategias: qa ? [] : [toma(estrategias)],
    total: qa ? 11600 : Math.round((8000 + r() * 60000) * 100) / 100,
    comGlobal: 0,
    peso: 0,
  });
}
for (const o of ejemplo) if (o.peso === 0) o.comGlobal = Math.round(o.total * 0.03 * 100) / 100;

// ---------- Ajuste: que los totales de las activas den lo mismo que NORIA ----------
const metas: Record<Indicador, number> = {
  total: 3980368.9,
  comGlobal: 160412.08,
  comEmpresa: 127199.7,
  comComisionistas: 32844.96,
  comAdicionales: 241717.2,
  comPaso: 8097.86,
  dispersado: 1134984.82,
  sinCuentaOrigen: 124954.14,
};
/** Qué parte de cada métrica lleva cada orden de ejemplo (además de su peso) */
const variacion: Record<Indicador, () => number> = {
  total: () => 1,
  comGlobal: () => 0.8 + r() * 0.4,
  comEmpresa: () => 0.8 + r() * 0.4,
  comComisionistas: () => (r() < 0.35 ? 0 : 0.6 + r() * 0.8),
  comAdicionales: () => (r() < 0.5 ? 0 : 0.4 + r() * 1.6),
  comPaso: () => (r() < 0.75 ? 0 : 0.5 + r()),
  dispersado: () => (r() < 0.4 ? 0 : 0.5 + r()),
  sinCuentaOrigen: () => (r() < 0.8 ? 0 : 0.5 + r()),
};
const cent = (n: number) => Math.round(n * 100) / 100;
const completas: OrdenReporte[] = vistas.map((v) => ({
  comEmpresa: 0,
  comComisionistas: 0,
  comAdicionales: 0,
  comPaso: 0,
  dispersado: 0,
  sinCuentaOrigen: 0,
  ...v,
}));
// Las vistas sin desglose: empresa y comisionistas salen de su comisión global
for (const o of completas) if (o.comGlobal && !o.comEmpresa && !o.comComisionistas) o.comEmpresa = o.comGlobal;
const activasEjemplo = ejemplo.filter((o) => o.peso > 0);
const filas: OrdenReporte[] = ejemplo.map(({ peso, ...o }) => ({ comEmpresa: 0, comComisionistas: 0, comAdicionales: 0, comPaso: 0, dispersado: 0, sinCuentaOrigen: 0, ...o }));
const filasActivas = filas.filter((_, i) => ejemplo[i].peso > 0);
for (const { clave } of indicadores) {
  const fijo = completas.filter((o) => !excluida(o)).reduce((a, o) => a + o[clave], 0);
  const pesos = activasEjemplo.map((o) => o.peso * variacion[clave]());
  const suma = pesos.reduce((a, p) => a + p, 0);
  const resto = metas[clave] - fijo;
  filasActivas.forEach((o, i) => (o[clave] = cent((pesos[i] / suma) * resto)));
  // El redondeo se lo queda la orden más grande
  const mayor = filasActivas.reduce((m, o) => (o[clave] > m[clave] ? o : m));
  mayor[clave] = cent(mayor[clave] + metas[clave] - fijo - filasActivas.reduce((a, o) => a + o[clave], 0));
}

/** Más recientes primero; en el mismo día, las de NORIA en su orden */
// ---------- Tramos y comisionistas de las órdenes de ejemplo ----------
const intermediarias = ['TECH INNOVATION ORIENTE, S.A. DE C.V.', 'ACABADOS Y MANTENIMIENTO SIERRA, S.A. DE C.V.', 'ADMINISTRACION Y FINANZAS LUMEN, S.A. DE C.V.', 'NEREO COMERCIALIZADORA INDUSTRIAL, S.A. DE C.V.'];
const comisionistas = ['A LEONEL ROJAS', 'OMAR CASTAÑEDA', 'FABIOLA PACHECO', 'HUGO MEDRANO', 'IVAN ROBLES', 'SAÚL DOMÍNGUEZ'];
for (const o of filas) {
  if (excluida(o)) continue;
  if (o.comPaso > 0) o.tramos = [{ empresa: toma(intermediarias), volumen: cent(o.total - o.comPaso), comision: o.comPaso }];
  if (o.comComisionistas > 0) {
    const descuentos = r() < 0.2 ? cent(o.comComisionistas * 0.05) : 0;
    // Octubre ya se pagó; noviembre, una parte
    const neto = cent(o.comComisionistas - descuentos);
    const pagado = o.fecha < '2026-11' ? neto : r() < 0.4 ? neto : 0;
    o.comisionistas = [{ nombre: toma(comisionistas), bruto: o.comComisionistas, descuentos, pagado }];
  }
}

// ---------- Sindicato y entrega (filtros avanzados) ----------
const sindicatosReporte = ['SINDICATO 0672', 'SINDICATO 0232', 'SINDICATO 6511', 'SINDICATO 4932'];
const huella = (t: string) => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
for (const o of [...completas, ...filas]) {
  if (!o.sindicato && (o.estrategias.includes('sindicato') || o.estrategias.includes('caja'))) o.sindicato = sindicatosReporte[huella(o.orden) % sindicatosReporte.length];
  const h = huella(o.orden);
  o.entrega ??= o.estrategias.includes('efectivo') ? 'Efectivo' : o.sindicato ? 'Sindicato' : !o.dispersado && h % 3 === 0 ? 'Ninguna' : h % 5 === 0 ? 'Proveedor' : 'Transferencia';
}

export const ordenesReporte: OrdenReporte[] = [...completas, ...filas].sort((a, b) => b.fecha.localeCompare(a.fecha));
