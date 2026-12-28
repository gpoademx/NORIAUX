/**
 * Esquema de flujo de una empresa (Traslados y Comisionistas de la empresa), como un flujo: la empresa de origen es un nodo luminoso y de él salen, en
 * abanico, curvas hacia cada intermediaria a la que puede trasladar ("Solo las seleccionadas"). Por cada curva corre
 * una partícula, como el dinero que pasa (se apaga con "reducir movimiento").
 * Lo usan la pantalla de Editar empresa (con arrastrar y soltar) y la ficha de la empresa (solo para ver).
 *
 * Las posiciones no se miden: cada destino mide FILA px de alto, así que las curvas se calculan directo.
 */
import { esc } from './listaTesoreria';

/** Alto de cada destino (h-11 = 44px) más el espacio entre ellos (gap-2 = 8px) */
const ALTO = 44;
const ESPACIO = 8;
const FILA = ALTO + ESPACIO;
/** Ancho de la zona de curvas */
const ANCHO = 96;

interface Opciones {
  /** Con × para quitar y los destinos se pueden arrastrar de vuelta a la lista */
  editable?: boolean;
  /** Código recién agregado: solo ese aparece con transición */
  nuevo?: string | undefined;
  /** Atributo del botón × (data-…) que recibe el código */
  quitar?: string;
  /** Lo que va a la derecha de cada destino (p. ej. el porcentaje) */
  extra?: ((d: Destino) => string) | undefined;
  /** Texto de la pastilla vacía */
  vacio?: { editable: string; consulta: string };
  /** Nombre del grupo de destinos para lectores de pantalla */
  etiqueta?: string;
  /** Clases de ancho de la lista (por defecto ocupa el resto) */
  ancho?: string;
  /** Rótulo sobre el nombre del nodo central (por defecto "Origen") */
  rotulo?: string;
}
export interface Destino {
  codigo: string;
  nombre: string;
}

let serie = 0;

function curvas(n: number, vacio: boolean, espejo = false) {
  const alto = n * FILA - ESPACIO;
  const medio = alto / 2;
  const id = `tr-flujo-${++serie}`;
  const ys = Array.from({ length: n }, (_, i) => i * FILA + ALTO / 2);
  const caminos = ys.map((y) => `M2 ${medio} C ${ANCHO * 0.55} ${medio}, ${ANCHO * 0.45} ${y}, ${ANCHO - 6} ${y}`);
  return `<svg aria-hidden="true" width="${ANCHO}" height="${alto}" viewBox="0 0 ${ANCHO} ${alto}" class="shrink-0 overflow-visible text-brand ${espejo ? '-scale-x-100' : ''}">
      <defs>
        <linearGradient id="${id}" x1="0" x2="${ANCHO}" y1="0" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stop-color="currentColor" stop-opacity="0.85" />
          <stop offset="1" stop-color="currentColor" stop-opacity="0.3" />
        </linearGradient>
      </defs>
      ${caminos
        .map(
          (d, i) => `<path id="${id}-${i}" d="${d}" fill="none" stroke="url(#${id})" stroke-width="1.5" stroke-linecap="round" ${vacio ? 'stroke-dasharray="3 4"' : ''} />
        <circle cx="${ANCHO - 6}" cy="${ys[i]}" r="2.5" class="fill-brand-soft" />
        ${
          vacio
            ? ''
            : `<circle r="2" class="fill-brand-soft motion-reduce:hidden" opacity="0">
          <animateMotion dur="2.6s" begin="${(i * 0.45).toFixed(2)}s" repeatCount="indefinite" calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines="0.45 0 0.55 1"><mpath href="#${id}-${i}" /></animateMotion>
          <animate attributeName="opacity" dur="2.6s" begin="${(i * 0.45).toFixed(2)}s" repeatCount="indefinite" values="0;0.9;0.9;0" keyTimes="0;0.15;0.8;1" />
        </circle>`
        }`,
        )
        .join('')}
    </svg>`;
}

export const diagramaTraslados = (origen: string, destinos: Destino[], o: Pick<Opciones, 'editable' | 'nuevo'> = {}) =>
  diagramaFlujo(origen, destinos, { ...o, quitar: 'quitar-tr', vacio: { editable: 'Suelta aquí las intermediarias a las que podrá trasladar', consulta: 'Ningún destino autorizado' }, etiqueta: 'Destinos autorizados' });

function nodoCentral(origen: string, rotulo: string) {
  // Un orbe con halo; el nombre va debajo, fuera del flujo, para que las curvas salgan del centro del orbe
  return `<div class="relative shrink-0">
      <span class="relative grid size-14 place-items-center">
        <span aria-hidden="true" class="absolute inset-0 rounded-full bg-brand/25 blur-md"></span>
        <span aria-hidden="true" class="absolute -inset-1.5 rounded-full border border-brand/25"></span>
        <span class="relative grid size-14 place-items-center rounded-full border border-brand/50 bg-[radial-gradient(circle_at_30%_25%,color-mix(in_oklab,var(--color-brand)_55%,transparent),color-mix(in_oklab,var(--color-brand)_12%,transparent)_70%)] text-brand-soft shadow-[0_0_24px_-6px_var(--color-brand)]">
          <svg aria-hidden="true" viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16"/><path d="M14 9h5a1 1 0 0 1 1 1v11"/><path d="M3 21h18M8 8h2M8 12h2M8 16h2"/></svg>
        </span>
      </span>
      <span class="absolute top-full left-1/2 mt-2.5 block w-32 -translate-x-1/2 text-center">
        <span class="block text-[0.625rem] font-medium tracking-[0.12em] text-brand-soft uppercase">${esc(rotulo)}</span>
        <span class="line-clamp-2 block text-[0.6875rem] font-semibold text-fg" title="${esc(origen)}">${esc(origen)}</span>
      </span>
    </div>`;
}

function lista(destinos: Destino[], { ancho = 'flex-1', editable = false, nuevo, quitar = 'quitar-tr', extra, vacio: textoVacio = { editable: 'Suelta aquí', consulta: 'Sin destinos' }, etiqueta = 'Destinos' }: Opciones) {
  const filas = !destinos.length
    ? `<li class="flex h-11 items-center rounded-full border border-dashed border-brand/40 bg-brand-tint/40 px-4 text-xs text-muted">${editable ? textoVacio.editable : textoVacio.consulta}</li>`
    : destinos
        .map((d, i) => {
          const entra = d.codigo === nuevo ? 'transition-[opacity,translate] duration-200 ease-out starting:-translate-x-2 starting:opacity-0 motion-reduce:transition-none' : '';
          return `<li ${editable ? `draggable="true" data-arrastrar="${esc(d.codigo)}" data-desde="diagrama"` : ''} class="group flex h-11 min-w-0 items-center gap-2.5 rounded-full border border-line bg-panel/80 pr-1.5 pl-1.5 shadow-[0_1px_0_0_color-mix(in_oklab,var(--color-tinte)_4%,transparent)_inset] transition-[border-color,translate] duration-200 hover:-translate-y-px hover:border-brand/40 motion-reduce:transition-none ${editable ? 'cursor-grab active:cursor-grabbing' : ''} ${entra}">
            <span class="grid size-8 shrink-0 place-items-center rounded-full bg-brand/15 text-[0.6875rem] font-bold text-brand-soft tabular-nums ring-1 ring-brand/30">${i + 1}</span>
            <span class="min-w-0 flex-1 truncate text-xs font-medium text-fg" title="${esc(d.nombre)}">${esc(d.nombre)}</span>
            ${extra ? extra(d) : ''}
            ${editable ? `<button type="button" data-${quitar}="${esc(d.codigo)}" aria-label="Quitar ${esc(d.nombre)}" class="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-muted opacity-70 transition hover:bg-danger/10 hover:text-danger-fg hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-brand-ring">×</button>` : ''}
          </li>`;
        })
        .join('');
  return `<ul class="m-0 flex min-w-0 ${ancho} list-none flex-col gap-2 p-0" aria-label="${esc(etiqueta)}">${filas}</ul>`;
}

export function diagramaFlujo(origen: string, destinos: Destino[], o: Opciones = {}) {
  // En celular va en vertical (origen arriba, destinos debajo, sin curvas) para que se lean los nombres
  return `<div class="flex min-h-40 min-w-0 items-center pr-1 pb-10 pl-9 max-sm:flex-col max-sm:gap-14 max-sm:pt-2 max-sm:pb-2 max-sm:pl-1 max-sm:[&>svg]:hidden max-sm:[&>ul]:w-full">
      ${nodoCentral(origen, o.rotulo ?? 'Origen')}
      ${curvas(Math.max(destinos.length, 1), !destinos.length)}
      ${lista(destinos, o)}
    </div>`;
}

/**
 * Esquema "pulpo": el nodo va al centro y le salen brazos a los dos lados, cada lado con sus propias opciones (uno
 * puede ser editable y el otro solo de consulta). Las curvas de la izquierda son las mismas en espejo.
 */
type Lado = Opciones & { destinos: Destino[] };
export function diagramaPulpo(origen: string, izquierda: Lado, derecha: Lado, rotulo = 'Origen') {
  const { destinos: iz } = izquierda;
  const { destinos: de } = derecha;
  return `<div class="flex min-h-40 min-w-0 items-center px-1 pb-10">
      ${lista(iz, { ancho: 'w-80 max-w-[40%] shrink max-lg:w-44 max-lg:max-w-none max-lg:shrink-0', ...izquierda })}
      ${curvas(Math.max(iz.length, 1), !iz.length, true)}
      ${nodoCentral(origen, rotulo)}
      ${curvas(Math.max(de.length, 1), !de.length)}
      ${lista(de, { ancho: 'flex-1 max-lg:min-w-56', ...derecha })}
    </div>`;
}
