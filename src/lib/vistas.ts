/**
 * Cuadrícula y kanban para pantallas que ya tienen su propia tabla (Reportes, Grupos, Entidades…).
 * Mismo aspecto que las listas de Tesorería (lib/listaTesoreria): tarjetas con borde que se levantan al pasar
 * y columnas con línea de color arriba. Cada tarjeta es un <li data-id> con un botón [data-ver].
 * La vista elegida se guarda con selectorVista (lib/directorio), una clave por pantalla.
 */
import { esc } from './listaTesoreria';

export type Vista = 'lista' | 'tarjetas' | 'kanban';

export interface ColumnaKanban<T> {
  titulo: string;
  /** Clase de color del texto (la línea de arriba usa currentColor) */
  punto: string;
  es: (t: T) => boolean;
}

interface Opciones<T> {
  /** Contenedor donde se pinta la cuadrícula o el kanban */
  caja: HTMLElement;
  vista: Vista;
  items: T[];
  id: (t: T) => string;
  /** Texto del botón para lectores de pantalla, p. ej. "Ver detalle de la orden 10.00.01" */
  etiqueta: (t: T) => string;
  /** Contenido de la tarjeta (cuadrícula) */
  tarjeta: (t: T) => string;
  /** Contenido corto para el kanban (por omisión, el de la tarjeta) */
  mini?: (t: T) => string;
  columnas: ColumnaKanban<T>[];
}

const boton = (t: string, etiqueta: string, clases: string) => `<button type="button" data-ver aria-label="${esc(etiqueta)}" class="${clases}">${t}</button>`;

export function pintarVista<T>(o: Opciones<T>) {
  const { caja, vista } = o;
  caja.hidden = vista === 'lista' || !o.items.length;
  if (vista === 'lista') {
    caja.innerHTML = '';
    return;
  }
  if (vista === 'tarjetas') {
    caja.innerHTML = `<ul class="m-0 grid list-none auto-rows-fr grid-cols-[repeat(auto-fill,minmax(17rem,1fr))] gap-3 p-3">${o.items
      .map(
        (t) =>
          `<li data-id="${esc(o.id(t))}" class="min-w-0">${boton(
            o.tarjeta(t),
            o.etiqueta(t),
            'flex h-full w-full cursor-pointer flex-col gap-2.5 rounded-xl border border-line-soft bg-panel p-4 text-left transition hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-[0_8px_30px_-12px] hover:shadow-brand/40 focus-visible:outline-2 focus-visible:outline-brand-ring motion-reduce:hover:translate-y-0',
          )}</li>`,
      )
      .join('')}</ul>`;
    return;
  }
  const mini = o.mini ?? o.tarjeta;
  caja.innerHTML = `<div class="flex items-start gap-3 overflow-x-auto p-3 escritorio:h-full escritorio:items-stretch">${o.columnas
    .map((c) => {
      const xs = o.items.filter(c.es);
      return `<section class="flex w-[17rem] shrink-0 flex-col rounded-xl bg-white/[0.02] ring-1 ring-line-soft sm:w-auto sm:min-w-[14rem] sm:flex-1 escritorio:max-h-full escritorio:min-h-0">
        <h3 class="m-0 flex items-center gap-2 rounded-t-xl border-t-2 border-current px-3.5 pt-3 pb-2.5 text-xs font-semibold ${c.punto}"><span class="text-fg-2">${esc(c.titulo)}</span><span class="ml-auto rounded-full bg-white/5 px-2 font-normal text-muted tabular-nums">${xs.length}</span></h3>
        <ul class="m-0 flex list-none flex-col gap-2 p-2 pt-0 escritorio:min-h-0 escritorio:overflow-y-auto">${
          xs.length
            ? xs
                .map(
                  (t) =>
                    `<li data-id="${esc(o.id(t))}">${boton(mini(t), o.etiqueta(t), 'flex w-full cursor-pointer flex-col gap-2 rounded-lg border border-line-soft bg-panel px-3 py-2.5 text-left transition hover:border-brand/50 focus-visible:outline-2 focus-visible:outline-brand-ring')}</li>`,
                )
                .join('')
            : '<li class="rounded-lg border border-dashed border-line-soft px-3 py-4 text-center text-xs text-muted">Nada por aquí</li>'
        }</ul>
      </section>`;
    })
    .join('')}</div>`;
}
