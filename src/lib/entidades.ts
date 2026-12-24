/**
 * Reportes · Entidades y Duplicados: todas las entidades del Directorio en una sola lista
 * (clientes, empresas, proveedores, sindicatos y comisionistas), con su folio y tipo.
 * Se leen del Directorio guardado en este navegador, más los clientes que se ven en las capturas
 * de NORIA y aún no están en el Directorio.
 */
import { cargarClientes, cargarContrapartes, guardarClientes, guardarContrapartes } from './directorioDatos';
import { infoTipo } from '../data/contrapartes';
import { normalizar } from './directorio';

export type TipoEntidad = 'Cliente' | 'Empresa' | 'Proveedor' | 'Sindicato' | 'Comisionista';
export const tiposEntidad: TipoEntidad[] = ['Cliente', 'Empresa', 'Proveedor', 'Sindicato', 'Comisionista'];

export interface Entidad {
  folio: string;
  nombre: string;
  tipo: TipoEntidad;
  rfc: string;
  grupo?: string | undefined;
  activo: boolean;
  /** CLABEs de sus cuentas */
  cuentas: string[];
  direccion?: string | undefined;
  /** Si se unificó con otra: folio de la que se quedó */
  unificadaEn?: string;
}

/** Clientes que se ven en NORIA (Reportes → Entidades y Duplicados) */
const deNoria: [string, string, string, string?][] = [
  ['CLI-00002', 'Valeria Mendoza Ortiz', 'GUGG880710WJ9'],
  ['CLI-00003', 'CERVECERIA DEL VALLE', 'VCG080920CH5'],
  ['CLI-00004', 'ACEROS ÍNDIGO', 'LZW130606J05'],
  ['CLI-00005', 'FAROLA, S.A. DE C.V.', 'ELH061117J31'],
  ['CLI-00006', 'AGROINDUSTRIAS LOS ÁLAMOS', 'AYF0807137D7'],
  ['CLI-00007', 'LAURA PATRICIA RIOS NAVA', 'ZAFV791020DX1'],
  ['CLI-00008', 'AURA CONSTRUCCIONES 71', 'JMP180516N61'],
  ['CLI-00009', 'AGUAS CLARAS DE MEXICO', 'UUG180425ZW5'],
  ['CLI-00010', 'AEROPUNTO S DE RL DE CV', 'AUD071011U97'],
  ['CLI-00011', 'SAPORE DI CASA', 'CKG0212198M4'],
  ['CLI-00012', 'LOGISTICA ARENA', 'ESB190304C01'],
  ['CLI-00013', 'BLINDAJES DEL NORTE, S.A. DE C.V.', 'YUM130611SW5'],
  ['CLI-00014', 'AFLUENTE CAPITAL', 'KFF221109J54'],
  ['CLI-00015', 'AUTOTRANSPORTES DE CARGA LOS PINOS', 'BEP680424WS5'],
  ['CLI-00016', 'PAOLA RUIZ CAMACHO', 'GYJC811214781'],
  ['CLI-03378', 'A-C PLUMA', 'NRF930824FT9', 'Av. constitucion 411 Int. 1602, Col. Monterrey Centro'],
  ['CLI-00277', 'AC PLUMA DEL VALLE', 'HXF011123MW9', 'AV. CONSTITUCION 411 Int. 1602, Col. Monterrey Centro'],
  ['CLI-00231', 'A.C. PLUMA OPERADORA', 'SDU060906YF8'],
  ['CLI-00208', 'AC PLUMA CUMBRES', 'AJM040128WE1'],
  ['CLI-00300', 'AC PLUMA ALIMENTOS', 'ZSV160228B15'],
];
/** De ejemplo: dos clientes que solo comparten cuenta bancaria */
const cuentaCompartida = '072580833374271837';
const ejemplo: Entidad[] = [
  { folio: 'CLI-01204', nombre: 'SERVICIOS INTEGRALES DEL NORTE', tipo: 'Cliente', rfc: 'WBF1710046N1', activo: true, cuentas: [cuentaCompartida] },
  { folio: 'CLI-02871', nombre: 'TALLERES UNIDOS DE APODACA', tipo: 'Cliente', rfc: 'CKU190204360', activo: true, cuentas: [cuentaCompartida] },
];

const CLAVE_UNIONES = 'flujo:duplicados:v1';
export interface Union {
  queda: string;
  une: string[];
  fecha: string;
  por: string;
  /** Los datos que se eligieron para el que se queda (cuando los registros traían valores distintos) */
  datos?: Partial<Record<CampoUnion, string>>;
}
export type CampoUnion = 'nombre' | 'rfc' | 'direccion';
export const camposUnion: Record<CampoUnion, string> = { nombre: 'Nombre', rfc: 'RFC', direccion: 'Dirección' };

/** Grupos que alguien marcó como "no son duplicados" (Descartar) */
const CLAVE_DESCARTADOS = 'flujo:duplicados-descartados:v1';
export const leerDescartados = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_DESCARTADOS) ?? '[]');
  } catch {
    return [];
  }
};
export const descartar = (id: string) => localStorage.setItem(CLAVE_DESCARTADOS, JSON.stringify([...new Set([...leerDescartados(), id])]));

/** Aplica la unión al Directorio: el que se queda toma los datos elegidos y las cuentas de los demás; los demás se eliminan. */
export function aplicarUnion(u: Union) {
  const clientes = cargarClientes();
  const qc = clientes.find((c) => c.codigo === u.queda);
  if (qc) {
    for (const f of u.une) {
      const o = clientes.find((c) => c.codigo === f);
      if (o) qc.cuentas.push(...o.cuentas.filter((x) => !qc.cuentas.some((y) => y.clabe === x.clabe)));
    }
    Object.assign(qc, Object.fromEntries(Object.entries(u.datos ?? {}).filter(([, v]) => v != null)));
    guardarClientes(clientes.filter((c) => !u.une.includes(c.codigo)));
  }
  const cps = cargarContrapartes();
  const qp = cps.find((c) => c.codigo === u.queda);
  if (qp) {
    for (const f of u.une) {
      const o = cps.find((c) => c.codigo === f);
      if (o) qp.cuentas.push(...o.cuentas.filter((x) => !qp.cuentas.some((y) => y.clabe === x.clabe)));
    }
    Object.assign(qp, Object.fromEntries(Object.entries(u.datos ?? {}).filter(([, v]) => v != null)));
    guardarContrapartes(cps.filter((c) => !u.une.includes(c.codigo)));
  }
  guardarUniones([...leerUniones(), u]);
}
export const leerUniones = (): Union[] => {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_UNIONES) ?? '[]');
  } catch {
    return [];
  }
};
export const guardarUniones = (u: Union[]) => localStorage.setItem(CLAVE_UNIONES, JSON.stringify(u));

export function leerEntidades(): Entidad[] {
  const lista: Entidad[] = [
    ...cargarClientes().map((c) => ({ folio: c.codigo, nombre: c.nombre, tipo: 'Cliente' as const, rfc: c.rfc, activo: c.activo, cuentas: c.cuentas.map((x) => x.clabe), direccion: c.direccion })),
    ...cargarContrapartes().map((c) => ({
      folio: c.codigo,
      nombre: c.nombre,
      tipo: infoTipo(c.tipo).nombre as TipoEntidad,
      rfc: c.rfc ?? '',
      grupo: c.grupo,
      activo: c.activo,
      cuentas: (c.cuentas ?? []).map((x) => x.clabe).filter(Boolean),
      direccion: c.direccion,
    })),
  ];
  const folios = new Set(lista.map((e) => e.folio));
  for (const [folio, nombre, rfc, direccion] of deNoria) if (!folios.has(folio)) lista.push({ folio, nombre, tipo: 'Cliente', rfc, activo: true, cuentas: [], direccion });
  for (const e of ejemplo) if (!folios.has(e.folio)) lista.push({ ...e });
  // Las unificadas quedan inactivas y apuntan a la que se quedó
  for (const u of leerUniones()) {
    for (const f of u.une) {
      const e = lista.find((x) => x.folio === f);
      if (e) Object.assign(e, { activo: false, unificadaEn: u.queda });
    }
    const q = lista.find((x) => x.folio === u.queda);
    if (q && u.datos) Object.assign(q, Object.fromEntries(Object.entries(u.datos).filter(([, v]) => v != null)));
  }
  return lista;
}

// ---------- Posibles duplicados ----------
export type Coincidencia = 'nombre' | 'rfc' | 'cuenta';
export const coincidencias: Record<Coincidencia, { nombre: string; chip: string }> = {
  nombre: { nombre: 'Nombre parecido', chip: 'border-violet-line/50 bg-violet-bg/60 text-violet-fg' },
  rfc: { nombre: 'Mismo RFC', chip: 'border-warn/40 bg-warn-bg/60 text-warn-fg' },
  cuenta: { nombre: 'Comparten cuenta bancaria', chip: 'border-sky/40 bg-sky-bg/60 text-sky-fg' },
};
export interface GrupoDuplicado {
  id: string;
  por: Coincidencia;
  /** Lo que coincide: el nombre base, el RFC o la CLABE */
  valor: string;
  registros: Entidad[];
  /** Los que solo comparten cuenta bancaria no se unifican */
  unificable: boolean;
}
/** Nombre sin acentos, espacios ni signos: "A.C. PLUMA" → "acpluma" */
const clave = (n: string) => normalizar(n).replace(/[^a-z0-9]/g, '');

export function buscarDuplicados(todas: Entidad[]): GrupoDuplicado[] {
  const vivas = todas.filter((e) => !e.unificadaEn);
  const grupos: GrupoDuplicado[] = [];
  const descartados = new Set(leerDescartados());
  // Nombre parecido: el nombre completo de uno es el inicio del otro, mismo tipo (por parejas, como NORIA)
  const conClave = vivas.map((e) => ({ e, k: clave(e.nombre) })).filter((x) => x.k.length >= 6);
  for (const a of conClave)
    for (const b of conClave)
      if (a.e !== b.e && a.e.tipo === b.e.tipo && b.k.startsWith(a.k) && (a.k !== b.k || a.e.folio < b.e.folio))
        grupos.push({ id: `nombre:${a.e.folio}:${b.e.folio}`, por: 'nombre', valor: a.e.nombre, registros: [a.e, b.e], unificable: true });
  // Mismo RFC
  const porRfc = Map.groupBy(vivas.filter((e) => e.rfc), (e) => e.rfc.toUpperCase());
  for (const [rfc, l] of porRfc) if (l.length > 1) grupos.push({ id: `rfc:${rfc}`, por: 'rfc', valor: rfc, registros: l, unificable: true });
  // Comparten cuenta bancaria (y nada más)
  const porCuenta = Map.groupBy(vivas.flatMap((e) => e.cuentas.map((c) => ({ c, e }))), (x) => x.c);
  for (const [clabe, l] of porCuenta) {
    const regs = [...new Set(l.map((x) => x.e))];
    if (regs.length < 2) continue;
    const yaJuntos = grupos.some((g) => regs.every((r) => g.registros.includes(r)));
    if (!yaJuntos) grupos.push({ id: `cuenta:${clabe}`, por: 'cuenta', valor: clabe, registros: regs, unificable: false });
  }
  return grupos.filter((g) => !descartados.has(g.id));
}
