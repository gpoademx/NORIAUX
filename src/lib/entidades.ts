/**
 * Reportes · Entidades y Duplicados: todas las entidades del Directorio en una sola lista
 * (clientes, empresas, proveedores, sindicatos y comisionistas), con su folio y tipo.
 * Se leen del Directorio guardado en este navegador, más los clientes que se ven en las capturas
 * de NORIA y aún no están en el Directorio.
 */
import { cargarClientes, cargarContrapartes } from './directorioDatos';
import { infoTipo } from '../data/contrapartes';
import { normalizar } from './directorio';

export type TipoEntidad = 'Cliente' | 'Empresa' | 'Proveedor' | 'Sindicato' | 'Comisionista';
export const tiposEntidad: TipoEntidad[] = ['Cliente', 'Empresa', 'Proveedor', 'Sindicato', 'Comisionista'];

export interface Entidad {
  folio: string;
  nombre: string;
  tipo: TipoEntidad;
  rfc: string;
  grupo?: string;
  activo: boolean;
  /** CLABEs de sus cuentas */
  cuentas: string[];
  /** Si se unificó con otra: folio de la que se quedó */
  unificadaEn?: string;
}

/** Clientes que se ven en NORIA (Reportes → Entidades y Duplicados) */
const deNoria: [string, string, string][] = [
  ['CLI-00002', 'Alejandra Dely Alamillo Rodriguez', 'AARA880715D88'],
  ['CLI-00003', 'CERVECERIA MODELO DE MEXICO', 'AMH080702RMA'],
  ['CLI-00004', 'ACEROS INSA', 'AIN131129RD1'],
  ['CLI-00005', 'AFAROQUI, S.A. DE C.V.', 'AFA061110NE5'],
  ['CLI-00006', 'AGROINDUSTRIAS CIENFUEGOS', 'ACI080219SI2'],
  ['CLI-00007', 'BLANCA VERONICA AVALOS RIVERA', 'AARB791108H46'],
  ['CLI-00008', 'AYRA CONSTRUCCIONES 71', 'ACS181122RD6'],
  ['CLI-00009', 'AGUASI DE MEXICO', 'AME180903868'],
  ['CLI-00010', 'AEROCENTER S DE RL DE CV', 'AER070629UG0'],
  ['CLI-00011', 'ARTE DI PIATTO', 'ADP021022MM0'],
  ['CLI-00012', 'ARUNA LOGISTICA', 'ALO191218I62'],
  ['CLI-00013', 'ARMORING EQUIPMENT, S.A. DE C.V.', 'AEQ1303045Q5'],
  ['CLI-00014', 'AFFLUX CAPITAL', 'ACA22081557A'],
  ['CLI-00015', 'AUTOTRANSPORTES DE CARGA TRESGUERRAS', 'ACT6808066SA'],
  ['CLI-00016', 'KATYA AYALA CHAVARRIA', 'AACK811209UL6'],
  ['CLI-03378', 'A-C POLLO', 'POL930520LE4'],
  ['CLI-00277', 'AC POLLO DEL VALLE', 'APV011009J64'],
  ['CLI-00231', 'A.C. POLLO OPERADORA', 'APO061223UV3'],
  ['CLI-00208', 'AC POLLO CUMBRES', 'APC040813SP0'],
  ['CLI-00300', 'AC POLLO ALIMENTOS', 'APA160309NH9'],
];
/** De ejemplo: dos clientes que solo comparten cuenta bancaria */
const cuentaCompartida = '072580011223344556';
const ejemplo: Entidad[] = [
  { folio: 'CLI-01204', nombre: 'SERVICIOS INTEGRALES DEL NORTE', tipo: 'Cliente', rfc: 'SIN170411AB3', activo: true, cuentas: [cuentaCompartida] },
  { folio: 'CLI-02871', nombre: 'TALLERES UNIDOS DE APODACA', tipo: 'Cliente', rfc: 'TUA190302KL8', activo: true, cuentas: [cuentaCompartida] },
];

const CLAVE_UNIONES = 'flujo:duplicados:v1';
export interface Union {
  queda: string;
  une: string[];
  fecha: string;
  por: string;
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
    ...cargarClientes().map((c) => ({ folio: c.codigo, nombre: c.nombre, tipo: 'Cliente' as const, rfc: c.rfc, activo: c.activo, cuentas: c.cuentas.map((x) => x.clabe) })),
    ...cargarContrapartes().map((c) => ({
      folio: c.codigo,
      nombre: c.nombre,
      tipo: infoTipo(c.tipo).nombre as TipoEntidad,
      rfc: c.rfc ?? '',
      grupo: c.grupo,
      activo: c.activo,
      cuentas: (c.cuentas ?? []).map((x) => x.clabe).filter(Boolean),
    })),
  ];
  const folios = new Set(lista.map((e) => e.folio));
  for (const [folio, nombre, rfc] of deNoria) if (!folios.has(folio)) lista.push({ folio, nombre, tipo: 'Cliente', rfc, activo: true, cuentas: [] });
  for (const e of ejemplo) if (!folios.has(e.folio)) lista.push({ ...e });
  // Las unificadas quedan inactivas y apuntan a la que se quedó
  for (const u of leerUniones()) for (const f of u.une) {
    const e = lista.find((x) => x.folio === f);
    if (e) Object.assign(e, { activo: false, unificadaEn: u.queda });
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
/** Nombre sin acentos, espacios ni signos: "A.C. POLLO" → "acpollo" */
const clave = (n: string) => normalizar(n).replace(/[^a-z0-9]/g, '');

export function buscarDuplicados(todas: Entidad[]): GrupoDuplicado[] {
  const vivas = todas.filter((e) => !e.unificadaEn);
  const grupos: GrupoDuplicado[] = [];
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
  return grupos;
}
