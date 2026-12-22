/**
 * Puente entre el catálogo de Estrategias (/estrategias) y la orden (paso 2).
 * - Qué estrategias están inactivas o eliminadas del catálogo.
 * - El flujo de cada estrategia tal como se configuró en el catálogo (orden, pasos quitados, opciones elegidas),
 *   que guarda FlujoDiagrama.astro en `flujo:estrategias`.
 * Todo vive en este navegador (localStorage).
 */
import { catalogoEstrategias, nombresCatalogo, plantillaBloques, plantillaExtras, lugaresPlantilla, bloquesEstandar, type PasoFlujo, type TipoPaso } from '../data/estrategias';
import type { IconName } from '../components/Icon.astro';

const CLAVE_CATALOGO = 'flujo:catalogo';
const CLAVE_FLUJOS = 'flujo:estrategias'; // la misma que usa FlujoDiagrama.astro

/** Estrategia creada desde el catálogo con "Nueva estrategia". */
export interface EstrategiaNueva {
  slug: string;
  label: string;
  icon: IconName;
  /** Color del ícono en HEX (p. ej. "#38bdf8") */
  color?: string;
  /** Versión anterior: clase de color de Tailwind */
  texto?: string;
  /** Bloques del flujo armado en "Nueva estrategia" (vacío = por definir) */
  pasos?: TipoPaso[];
  /** Versión anterior: "estandar" = receptora → intermediaria → pagadora; "pendiente" = por definir */
  flujo?: 'estandar' | 'pendiente';
  sinDispersiones: boolean;
}

/** Cambios hechos con el lápiz a una estrategia original (su flujo se ajusta en su diagrama). */
export interface EdicionEstrategia {
  label?: string;
  icon?: IconName;
  color?: string;
  sinDispersiones?: boolean;
}

export interface EstadoCatalogo {
  inactivas: string[];
  eliminadas: string[];
  nuevas: EstrategiaNueva[];
  ediciones: Record<string, EdicionEstrategia>;
}

const leer = <T>(clave: string, vacio: T): T => {
  try {
    return { ...vacio, ...JSON.parse(localStorage.getItem(clave) ?? '{}') };
  } catch {
    return vacio;
  }
};

/** Pinta el ícono de una estrategia nueva con su color (HEX, o la clase de la versión anterior). */
export function pintarColor(el: HTMLElement, n: EstrategiaNueva) {
  if (n.color) el.style.color = n.color;
  else if (n.texto) el.classList.add(n.texto);
}

/** Bloques del flujo de una estrategia nueva (compatible con las creadas antes del constructor). */
export const bloquesDe = (n: EstrategiaNueva): TipoPaso[] => n.pasos ?? (n.flujo === 'estandar' ? bloquesEstandar : []);

export const leerCatalogo = () => leer<EstadoCatalogo>(CLAVE_CATALOGO, { inactivas: [], eliminadas: [], nuevas: [], ediciones: {} });

/** ¿Esta estrategia (original con sus ediciones, o nueva) no lleva dispersiones? */
export function sinDispersionesDe(slug: string, e = leerCatalogo()): boolean {
  const original = catalogoEstrategias.find((c) => c.slug === slug);
  if (original) return e.ediciones[slug]?.sinDispersiones ?? !!original.sinDispersiones;
  return !!e.nuevas.find((n) => n.slug === slug)?.sinDispersiones;
}

/** "Crédito Puente" → "credito-puente" (único entre las existentes). */
export function slugNuevo(nombre: string, e = leerCatalogo()): string {
  const base = nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'estrategia';
  const usados = new Set([...catalogoEstrategias.map((c) => c.slug), ...e.nuevas.map((n) => n.slug)]);
  let slug = base;
  for (let i = 2; usados.has(slug); i++) slug = `${base}-${i}`;
  return slug;
}
export const guardarCatalogo = (e: EstadoCatalogo) => localStorage.setItem(CLAVE_CATALOGO, JSON.stringify(e));

/** ¿Se puede usar esta estrategia en una orden? (activa y no eliminada del catálogo) */
export function disponible(slug: string, e = leerCatalogo()) {
  return !e.inactivas.includes(slug) && !e.eliminadas.includes(slug);
}

/** Las órdenes guardadas antes usaban otros ids para algunas estrategias. */
const ALIAS: Record<string, string> = { caja: 'caja-ahorro', sincruce: 'sin-cruce' };
export const normalizarSlug = (k: string) => ALIAS[k] ?? k;

/**
 * ¿Se salta el paso 5 (Dispersiones)? Solo si TODAS las estrategias de la orden son sin dispersiones
 * (p. ej. únicamente Sin cruce). Si hay alguna otra estrategia, las dispersiones siguen activas.
 */
export const ordenSinDispersiones = (o: { estrategias?: { k: string }[] } | null) =>
  !!o?.estrategias?.length &&
  o.estrategias.every((e) => sinDispersionesDe(normalizarSlug(e.k)));

export interface PasoMostrado extends PasoFlujo {
  /** Cuántas opciones (empresas, proveedores…) se habilitaron en el catálogo */
  elegidas: number;
  /** Cómo se llaman esas opciones ("empresas", "proveedor"…) según la cantidad */
  nombre: string;
}

/**
 * Pasos del flujo de una estrategia (o de una de sus opciones) en el orden configurado en el catálogo,
 * sin los pasos que se quitaron. `null` si la estrategia aún no tiene flujo.
 */
export function pasosConfigurados(slug: string, variante?: string): PasoMostrado[] | null {
  const e = catalogoEstrategias.find((x) => x.slug === slug);
  let pasos: PasoFlujo[] | undefined;
  let id = slug;
  /** Índice con el que se guarda la configuración de cada paso */
  let lugares: number[] | undefined;
  if (e) {
    const v = e.variantes?.find((x) => x.id === variante) ?? e.variantes?.[0];
    pasos = v?.flujo ?? e.flujo;
    if (v) id = `${slug}-${v.id}`;
  } else {
    // Estrategia nueva: sus bloques ocupan lugares de la plantilla (ver lugaresPlantilla).
    const nueva = leerCatalogo().nuevas.find((n) => n.slug === slug);
    const tipos = nueva ? bloquesDe(nueva) : [];
    if (tipos.length) {
      pasos = plantillaBloques;
      lugares = lugaresPlantilla(tipos);
    }
  }
  if (!pasos) return null;

  const conf = leer<Record<string, { orden?: number[]; quitados?: number[]; elegidas?: Record<string, string[]>; fijas?: Record<string, string>; extras?: number[] }>>(CLAVE_FLUJOS, {})[id];
  const todos = lugares ?? pasos.map((_, i) => i);
  // Pasos agregados con "Agregar paso": van después de los propios (ver plantillaExtras).
  const propios = pasos;
  const extras = (conf?.extras ?? []).filter((i) => i >= propios.length && i < propios.length + plantillaExtras.length);
  const lista = [...propios, ...plantillaExtras.map((x) => x.paso)];
  const columna = [...todos.filter((i) => !propios[i].destino), ...extras];
  const destino = todos.find((i) => propios[i].destino) ?? -1;
  const quitados = new Set(conf?.quitados ?? []);
  // Si la configuración no corresponde al flujo actual, se usa el orden original.
  const valido = conf?.orden && [...conf.orden, ...[...quitados].filter((i) => columna.includes(i))].sort().join() === [...columna].sort().join();
  const orden = valido ? conf!.orden! : columna;
  const indices = [...orden, ...(destino >= 0 && !quitados.has(destino) ? [destino] : [])];

  return indices.map((i) => {
    const elegidas = conf?.elegidas?.[i]?.length ?? 0;
    const n = nombresCatalogo[lista[i].catalogo];
    // Empresa fija: la que eligió el administrador en el catálogo (o la predeterminada).
    const empresaFija = lista[i].empresaFija ? (conf?.fijas?.[i] ?? lista[i].empresaFija) : undefined;
    return { ...lista[i], empresaFija, elegidas, nombre: elegidas === 1 ? n.singular : n.plural };
  });
}
