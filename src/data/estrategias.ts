import type { IconName } from '../components/Icon.astro';

/**
 * Grupos empresariales y sus empresas (datos de ejemplo).
 * Grupo Río es el grupo principal: si todo el flujo es de Grupo Río se ejecuta lineal;
 * si la receptora es de otro grupo, hace falta un "cambio de grupo".
 */
export const GRUPO_PRINCIPAL = 'Grupo Río';
export const gruposEmpresas: Record<string, string[]> = {
  'Grupo Río': ['Nereo Constructora', 'Grupo Río', 'Kuspit', 'Logística Sierra Alta', 'Comercializadora'],
  'Grupo Vértice': ['Grupo Industrial Vértice', 'Comercializadora Nébula'],
  'Grupo Altamar': ['Servicios Integrales Altamar', 'Consultores Pacífico'],
};
/** Grupo al que pertenece una empresa. */
export const grupoDe = (empresa: string) => Object.entries(gruposEmpresas).find(([, es]) => es.includes(empresa))?.[0];
const empresasDeOtrosGrupos = Object.entries(gruposEmpresas).flatMap(([g, es]) => (g === GRUPO_PRINCIPAL ? [] : es));

/** Opciones que se pueden habilitar en cada paso (datos de ejemplo). */
export const catalogos = {
  empresas: Object.values(gruposEmpresas).flat(),
  /** Solo empresas de Grupo Río */
  empresasGrupoRio: gruposEmpresas[GRUPO_PRINCIPAL],
  /** Empresas de cualquier grupo que no sea Grupo Río */
  empresasOtrosGrupos: empresasDeOtrosGrupos,
  proveedores: ['Distribuidora El Faro', 'Suministros Delta', 'Abastecedora del Bajío', 'Materiales Cumbre'],
  sindicatos: ['Sindicato Unión Obrera del Norte', 'Sindicato de Trabajadores Vértice', 'Sindicato Progreso Laboral'],
  sofoms: ['SOFOM Crédito Ágil', 'SOFOM Financiera del Bajío', 'SOFOM Impulsa Capital'],
  bancos: ['BBVA', 'Banorte', 'Santander', 'Banamex', 'HSBC'],
  /** Grupos de origen desde los que se puede hacer el cambio a Grupo Río */
  grupos: Object.keys(gruposEmpresas).filter((g) => g !== GRUPO_PRINCIPAL),
};
export type Catalogo = keyof typeof catalogos;

/** Cómo se nombra cada catálogo en el panel (plural y singular). */
export const nombresCatalogo: Record<Catalogo, { plural: string; singular: string }> = {
  empresas: { plural: 'empresas', singular: 'empresa' },
  empresasGrupoRio: { plural: 'empresas', singular: 'empresa' },
  empresasOtrosGrupos: { plural: 'empresas', singular: 'empresa' },
  proveedores: { plural: 'proveedores', singular: 'proveedor' },
  sindicatos: { plural: 'sindicatos', singular: 'sindicato' },
  bancos: { plural: 'bancos', singular: 'banco' },
  grupos: { plural: 'grupos', singular: 'grupo' },
  sofoms: { plural: 'SOFOM', singular: 'SOFOM' },
};

/** Un paso del flujo de una estrategia, de arriba hacia abajo. */
export interface PasoFlujo {
  titulo: string;
  detalle: string;
  icon: IconName;
  /** Qué se puede elegir en este paso */
  catalogo: Catalogo;
  opcional?: boolean;
  /** Paso final que se dibuja a la derecha, al que llega la línea punteada */
  destino?: boolean;
  /** Paso de transición que se dibuja como círculo morado (p. ej. "Cambio de grupo") */
  compacto?: boolean;
  /** Paso sin opciones que elegir: siempre va a este destino (p. ej. el cambio de grupo siempre es a Grupo Río) */
  destinoFijo?: string;
  /** Empresa que siempre ocupa este paso; no se elige (p. ej. la última pagadora de SOFOM: Comercializadora) */
  empresaFija?: string | undefined;
  /** Empresa de cuyo grupo salen los recursos en el cambio de grupo (p. ej. "empresa receptora") */
  origen?: string;
}

/** Una opción dentro de una estrategia que tiene varias formas de operar (p. ej. Efectivo). */
export interface VarianteFlujo {
  id: string;
  label: string;
  descripcion: string;
  icon: IconName;
  flujo: PasoFlujo[];
}

/** Catálogo de estrategias (sección Estrategias). Se muestran en el orden de `orden`. */
export interface EstrategiaCatalogo {
  slug: string;
  label: string;
  orden: number;
  icon: IconName;
  /** Clase de color de Tailwind para el ícono */
  texto: string;
  activo: boolean;
  /** Flujo de la estrategia; sin definir todavía si no viene */
  flujo?: PasoFlujo[];
  /** Si la estrategia tiene varias opciones, cada una con su propio flujo (en lugar de `flujo`) */
  variantes?: VarianteFlujo[];
  /** Base de cálculo que no se puede cambiar en la orden (p. ej. Sobrenómina: siempre "Monto específico") */
  baseFija?: string;
  /** En la orden no se elige la opción: depende del grupo de esta empresa (p. ej. "empresa receptora").
   *  El paso 2 muestra un recordatorio de la regla en lugar del selector. */
  opcionSegunGrupo?: string;
  /** Con esta estrategia la orden no lleva dispersiones (se salta el paso 5) */
  sinDispersiones?: boolean;
  /** Banco que cobra una comisión única por cada tarjeta que se entrega al cliente (Eleven) */
  tarjetas?: { costo: number };
  /** Muestra además el "Monto base" (total de ingresos, solo informativo), distinto del monto específico (Sobrenómina) */
  pideMontoBase?: boolean;
}

/** Flujo estándar (Transferencia, Sin cruce y las estrategias nuevas): el mismo del paso 4 (Traslados). */
export const flujoTransferencia: PasoFlujo[] = [
  { titulo: 'Empresa receptora', detalle: 'Recibe el depósito', icon: 'list', catalogo: 'empresas' },
  { titulo: 'Empresa intermediaria', detalle: 'Cobra comisión de paso', icon: 'arrows', opcional: true, catalogo: 'empresas' },
  { titulo: 'Empresa pagadora', detalle: 'Entrega el saldo neto', icon: 'columns', catalogo: 'empresas' },
];

/** Efectivo: dos opciones, cada una con su flujo. */
const variantesEfectivo: VarianteFlujo[] = [
  {
    id: 'proveedor',
    label: 'Por proveedor',
    descripcion: 'El efectivo se obtiene a través de un proveedor',
    icon: 'user',
    flujo: [
      { titulo: 'Empresa receptora', detalle: 'Recibe el depósito', icon: 'list', catalogo: 'empresas' },
      { titulo: 'Empresa intermediaria', detalle: 'Cobra comisión de paso', icon: 'arrows', opcional: true, catalogo: 'empresas' },
      { titulo: 'Empresa pagadora', detalle: 'Paga al proveedor', icon: 'columns', catalogo: 'empresas' },
      { titulo: 'Proveedor', detalle: 'Entrega el efectivo', icon: 'user', destino: true, catalogo: 'proveedores' },
    ],
  },
  {
    id: 'bancarizacion',
    label: 'Por bancarización',
    descripcion: 'El efectivo se obtiene por bancarización',
    icon: 'landmark',
    flujo: [
      { titulo: 'Empresa receptora', detalle: 'Recibe el depósito', icon: 'list', catalogo: 'empresas' },
      { titulo: 'Empresa intermediaria', detalle: 'Cobra comisión de paso', icon: 'arrows', opcional: true, catalogo: 'empresas' },
      { titulo: 'Empresa pagadora', detalle: 'Entrega el saldo neto', icon: 'columns', catalogo: 'empresas' },
      // El nombre completo no cabe en una línea del nodo: se reparte entre título y detalle.
      { titulo: 'Solicitud de entrega', detalle: 'de efectivo', icon: 'dollar', destino: true, catalogo: 'bancos' },
    ],
  },
];

const flujoSindicato: PasoFlujo[] = [
  { titulo: 'Empresa receptora', detalle: 'Recibe el depósito', icon: 'list', catalogo: 'empresas' },
  { titulo: 'Empresa intermediaria', detalle: 'Cobra comisión de paso', icon: 'arrows', opcional: true, catalogo: 'empresas' },
  { titulo: 'Empresa pagadora', detalle: 'Paga al sindicato', icon: 'columns', catalogo: 'empresas' },
  { titulo: 'Sindicato', detalle: 'Recibe el pago', icon: 'club', destino: true, catalogo: 'sindicatos' },
];

/**
 * Flujos que dependen del grupo de una pagadora (Eleven, Caja de ahorro, SOFOM).
 * El cambio de grupo siempre va justo después de esa pagadora:
 * - Si la pagadora es de Grupo Río, el flujo es lineal (sin cambio de grupo).
 * - Si es de otro grupo, después de ella se hace el cambio de grupo a Grupo Río.
 * `antes`: pasos previos a la pagadora; `despues`: pasos posteriores (ya en Grupo Río).
 */
const variantesPorGrupo = (
  decide: { titulo: string; nombre: string; icon: IconName },
  antes: PasoFlujo[],
  despues: PasoFlujo[],
): VarianteFlujo[] => [
  {
    id: 'sin-cambio',
    label: 'Sin cambio de grupo',
    descripcion: `La ${decide.nombre} es de Grupo Río: el flujo es lineal`,
    icon: 'arrows',
    flujo: [...antes, { titulo: decide.titulo, detalle: 'De Grupo Río', icon: decide.icon, catalogo: 'empresasGrupoRio' }, ...despues],
  },
  {
    id: 'con-cambio',
    label: 'Con cambio de grupo',
    descripcion: `La ${decide.nombre} es de otro grupo: pasa a Grupo Río`,
    icon: 'repeat',
    flujo: [
      ...antes,
      { titulo: decide.titulo, detalle: 'De otro grupo', icon: decide.icon, catalogo: 'empresasOtrosGrupos' },
      // Siempre a Grupo Río: los recursos salen del grupo de la pagadora; no hay nada que elegir.
      { titulo: 'Cambio de grupo', detalle: 'Pasa los recursos a Grupo Río', icon: 'repeat', compacto: true, catalogo: 'grupos', destinoFijo: GRUPO_PRINCIPAL, origen: decide.nombre },
      ...despues,
    ],
  },
];

/** Eleven y Caja de ahorro: receptora → intermediaria → pagadora (→ cambio de grupo si la pagadora no es de Grupo Río). */
const variantesPagadora = () =>
  variantesPorGrupo(
    { titulo: 'Empresa pagadora', nombre: 'empresa pagadora', icon: 'columns' },
    [
      { titulo: 'Empresa receptora', detalle: 'Recibe el depósito', icon: 'list', catalogo: 'empresas' },
      { titulo: 'Empresa intermediaria', detalle: 'Cobra comisión de paso', icon: 'arrows', opcional: true, catalogo: 'empresas' },
    ],
    [],
  );

/** SOFOM: pagadora (→ cambio de grupo si no es de Grupo Río) → intermediaria → Comercializadora → SOFOM. */
const variantesSofom = () =>
  variantesPorGrupo({ titulo: 'Empresa pagadora', nombre: 'primera empresa pagadora', icon: 'columns' }, [], [
    { titulo: 'Empresa intermediaria', detalle: 'Cobra comisión de paso', icon: 'arrows', opcional: true, catalogo: 'empresasGrupoRio' },
    // La última pagadora siempre es Comercializadora (de Grupo Río).
    { titulo: 'Empresa pagadora', detalle: 'Comercializadora', icon: 'columns', catalogo: 'empresasGrupoRio', empresaFija: 'Comercializadora' },
    { titulo: 'SOFOM', detalle: 'Recibe los recursos', icon: 'sofom', destino: true, catalogo: 'sofoms' },
  ]);

/** Sobrenómina: dos opciones, por empresa o por sindicato. */
const variantesSobrenomina: VarianteFlujo[] = [
  {
    id: 'empresa',
    label: 'Por empresa',
    descripcion: 'La nómina se paga desde una empresa',
    icon: 'columns',
    flujo: [
      { titulo: 'Empresa receptora', detalle: 'Recibe el depósito', icon: 'list', catalogo: 'empresas' },
      { titulo: 'Empresa intermediaria', detalle: 'Cobra comisión de paso', icon: 'arrows', opcional: true, catalogo: 'empresas' },
      { titulo: 'Empresa pagadora', detalle: 'Entrega el saldo neto', icon: 'columns', catalogo: 'empresas' },
    ],
  },
  {
    id: 'sindicato',
    label: 'Por sindicato',
    descripcion: 'La nómina se paga a través de un sindicato',
    icon: 'club',
    flujo: [
      { titulo: 'Empresa receptora', detalle: 'Recibe el depósito', icon: 'list', catalogo: 'empresas' },
      { titulo: 'Empresa intermediaria', detalle: 'Cobra comisión de paso', icon: 'arrows', opcional: true, catalogo: 'empresas' },
      { titulo: 'Empresa pagadora', detalle: 'Paga al sindicato', icon: 'columns', catalogo: 'empresas' },
      { titulo: 'Sindicato', detalle: 'Recibe el pago', icon: 'club', destino: true, catalogo: 'sindicatos' },
    ],
  },
];

/** SCP: pagadora → intermediaria → receptora (siempre Merkel) → sindicato (siempre Profesionistas). */
const flujoScp: PasoFlujo[] = [
  { titulo: 'Empresa pagadora', detalle: 'Inicia el flujo', icon: 'columns', catalogo: 'empresas' },
  { titulo: 'Empresa intermediaria', detalle: 'Cobra comisión de paso', icon: 'arrows', opcional: true, catalogo: 'empresas' },
  { titulo: 'Empresa receptora', detalle: 'Merkel', icon: 'list', catalogo: 'empresas', empresaFija: 'Merkel' },
  { titulo: 'Sindicato', detalle: 'Profesionistas', icon: 'club', destino: true, catalogo: 'sindicatos', empresaFija: 'Profesionistas' },
];

export const catalogoEstrategias: EstrategiaCatalogo[] = [
  { slug: 'transferencia', label: 'Transferencia', orden: 1, icon: 'arrows', texto: 'text-s-transferencia', activo: true, flujo: flujoTransferencia },
  { slug: 'efectivo', label: 'Efectivo', orden: 2, icon: 'dollar', texto: 'text-s-efectivo', activo: true, variantes: variantesEfectivo },
  { slug: 'scp', label: 'SCP', orden: 3, icon: 'landmark', texto: 'text-s-scp', activo: true, flujo: flujoScp },
  { slug: 'sindicato', label: 'Sindicato', orden: 4, icon: 'club', texto: 'text-s-sindicato', activo: true, flujo: flujoSindicato },
  { slug: 'sobrenomina', label: 'Sobrenómina', orden: 5, icon: 'card', texto: 'text-s-sobrenomina', activo: true, variantes: variantesSobrenomina, baseFija: 'Monto específico', pideMontoBase: true },
  { slug: 'caja-ahorro', label: 'Caja de ahorro', orden: 7, icon: 'pawn', texto: 'text-s-caja', activo: true, variantes: variantesPagadora(), opcionSegunGrupo: 'empresa pagadora' },
  { slug: 'eleven', label: 'Eleven', orden: 9, icon: 'columns', texto: 'text-s-eleven', activo: true, variantes: variantesPagadora(), opcionSegunGrupo: 'empresa pagadora', tarjetas: { costo: 100 } },
  { slug: 'sofom', label: 'SOFOM', orden: 10, icon: 'sofom', texto: 'text-s-sofom', activo: true, variantes: variantesSofom(), opcionSegunGrupo: 'primera empresa pagadora' },
  { slug: 'sin-cruce', label: 'Sin cruce', orden: 12, icon: 'arrow-up-right', texto: 'text-s-sincruce', activo: true, flujo: flujoTransferencia, sinDispersiones: true },
];

/** Íconos que se pueden elegir al crear una estrategia nueva. */
export const iconosEstrategia: IconName[] = [
  'arrows', 'dollar', 'cash', 'coins', 'wallet', 'piggy', 'card', 'landmark', 'building', 'briefcase',
  'receipt', 'percent', 'pie', 'chart', 'trending', 'scale', 'handshake', 'shield', 'key', 'lock',
  'club', 'user', 'pawn', 'columns', 'sofom', 'database', 'globe', 'truck', 'anchor', 'flag',
  'target', 'star', 'crown', 'gift', 'tag', 'bell', 'clock', 'calendar', 'bolt', 'leaf',
  'diamond', 'waves', 'repeat', 'branch', 'arrow-up-right', 'link', 'file', 'home',
];

/** Colores de muestra para una estrategia nueva (también se puede escribir cualquier código HEX). */
export const coloresEstrategia = [
  { nombre: 'Cielo', hex: '#38bdf8' },
  { nombre: 'Azul', hex: '#60a5fa' },
  { nombre: 'Índigo', hex: '#818cf8' },
  { nombre: 'Violeta', hex: '#a78bfa' },
  { nombre: 'Morado', hex: '#c084fc' },
  { nombre: 'Fucsia', hex: '#e879f9' },
  { nombre: 'Rosa', hex: '#f472b6' },
  { nombre: 'Coral', hex: '#fb7185' },
  { nombre: 'Rojo', hex: '#f87171' },
  { nombre: 'Naranja', hex: '#fb923c' },
  { nombre: 'Ámbar', hex: '#fbbf24' },
  { nombre: 'Amarillo', hex: '#facc15' },
  { nombre: 'Lima', hex: '#a3e635' },
  { nombre: 'Verde', hex: '#4ade80' },
  { nombre: 'Esmeralda', hex: '#34d399' },
  { nombre: 'Turquesa', hex: '#2dd4bf' },
  { nombre: 'Cian', hex: '#22d3ee' },
  { nombre: 'Gris', hex: '#94a3b8' },
];

/**
 * Bloques para armar el flujo de una estrategia nueva (se pueden repetir).
 * El catálogo dibuja estas estrategias con una plantilla que trae POR_TIPO pasos de cada tipo;
 * cada paso usado toma el lugar `indice del tipo × POR_TIPO + ocurrencia`, así su configuración
 * (empresas elegidas, orden, quitados) queda ligada siempre al mismo paso.
 */
export const tiposPaso = ['receptora', 'intermediaria', 'pagadora', 'cambio'] as const;
export type TipoPaso = (typeof tiposPaso)[number];
export const POR_TIPO = 6;

export const bloquesFlujo: Record<TipoPaso, PasoFlujo> = {
  receptora: { titulo: 'Empresa receptora', detalle: 'Recibe el depósito', icon: 'list', catalogo: 'empresas' },
  intermediaria: { titulo: 'Empresa intermediaria', detalle: 'Cobra comisión de paso', icon: 'arrows', opcional: true, catalogo: 'empresas' },
  pagadora: { titulo: 'Empresa pagadora', detalle: 'Entrega el saldo neto', icon: 'columns', catalogo: 'empresas' },
  cambio: { titulo: 'Cambio de grupo', detalle: 'Pasa los recursos a Grupo Río', icon: 'repeat', compacto: true, catalogo: 'grupos', destinoFijo: GRUPO_PRINCIPAL, origen: 'empresa anterior' },
};

/**
 * Pasos que el aprobador o el administrador pueden agregar al flujo de cualquier estrategia
 * ("Agregar paso" en su diagrama), sin depender del equipo de sistemas.
 * Cada diagrama trae EXTRAS_POR_TIPO lugares de cada tipo después de sus pasos propios:
 * el lugar k queda en el índice `pasos.length + k`.
 */
export const tiposExtra = ['receptora', 'intermediaria', 'pagadora', 'sindicato', 'cambio'] as const;
export type TipoExtra = (typeof tiposExtra)[number];
export const EXTRAS_POR_TIPO = 3;
export const bloquesExtra: Record<TipoExtra, PasoFlujo> = {
  ...bloquesFlujo,
  sindicato: { titulo: 'Sindicato', detalle: 'Recibe el pago', icon: 'club', catalogo: 'sindicatos' },
};
export const plantillaExtras: { tipo: TipoExtra; paso: PasoFlujo }[] = tiposExtra.flatMap((tipo) =>
  Array.from({ length: EXTRAS_POR_TIPO }, () => ({ tipo, paso: bloquesExtra[tipo] })),
);

/** El flujo estándar como bloques. */
export const bloquesEstandar: TipoPaso[] = ['receptora', 'intermediaria', 'pagadora'];

/** Todos los pasos de la plantilla, en el orden de sus lugares. */
export const plantillaBloques: PasoFlujo[] = tiposPaso.flatMap((t) => Array.from({ length: POR_TIPO }, () => bloquesFlujo[t]));

/** Lugar en la plantilla de cada bloque de un flujo armado. */
export function lugaresPlantilla(tipos: TipoPaso[]): number[] {
  const vistos: Partial<Record<TipoPaso, number>> = {};
  return tipos.map((t) => {
    const k = (vistos[t] = (vistos[t] ?? -1) + 1);
    return tiposPaso.indexOf(t) * POR_TIPO + k;
  });
}
