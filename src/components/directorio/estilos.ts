/** Clases compartidas por las pantallas del Directorio (Clientes y Contrapartes). */
export const tarjeta = 'rounded-xl border border-line-soft bg-panel';
export const ancho = 'mx-auto w-full max-w-[96rem]';
export const botonPrimario =
  'inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-3.5 text-sm font-semibold text-white transition hover:bg-brand-hover hover:shadow-[0_0_20px] hover:shadow-brand/40 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ring';
export const botonSecundario =
  'inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-line-strong px-3.5 text-sm font-medium text-fg transition hover:border-brand-ring hover:bg-chip disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ring';
export const botonEliminar =
  'inline-flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-red-500/40 px-3.5 text-sm font-medium text-red-400 transition hover:bg-red-500/15 disabled:cursor-not-allowed disabled:border-line disabled:text-muted disabled:hover:bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400';
export const segmento =
  'inline-flex min-h-8 cursor-pointer items-center rounded-md px-3 text-xs font-medium whitespace-nowrap text-muted transition-colors hover:text-fg has-checked:bg-white/[0.08] has-checked:text-fg has-checked:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)] has-focus-visible:outline-2 has-focus-visible:outline-brand-ring';
/** Barra de herramientas: todos los controles miden lo mismo y comparten superficie.
 *  Si no caben a lo ancho (celular, tablet), los segmentos bajan a otro renglón en lugar de cortarse. */
export const grupoSegmentos = 'inline-flex min-h-10 max-w-full flex-wrap items-center gap-0.5 rounded-lg border border-line bg-panel p-1';
export const campoBusqueda =
  'h-10 w-full appearance-none rounded-lg border border-line bg-panel pr-10 pl-9 text-sm text-fg scheme-dark outline-none transition placeholder:text-muted/80 hover:border-line-strong focus:border-brand-ring focus:ring-3 focus:ring-brand-ring/20';
export const botonBarra =
  'inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-line bg-panel px-3 text-xs font-medium text-fg-2 transition select-none hover:border-line-strong hover:text-fg focus-visible:outline-2 focus-visible:outline-brand-ring';
/** Interruptor (checkbox con class="peer sr-only" justo antes) */
export const interruptor =
  "relative h-4 w-7 shrink-0 rounded-full bg-line-strong transition-colors after:absolute after:top-0.5 after:left-0.5 after:size-3 after:rounded-full after:bg-white after:shadow after:transition-transform after:content-[''] peer-checked:bg-brand peer-checked:after:translate-x-3 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-ring"
export const conteo = 'ml-1.5 text-muted text-[0.6875rem] font-semibold tabular-nums';
export const drawer =
  'fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full translate-x-full overflow-hidden border-0 bg-transparent p-0 text-fg transition-all transition-discrete duration-300 ease-out open:translate-x-0 starting:open:translate-x-full backdrop:bg-black/0 backdrop:transition-all backdrop:transition-discrete backdrop:duration-300 open:backdrop:bg-black/55 starting:open:backdrop:bg-black/0 motion-reduce:transition-none';
export const drawerCaja = 'flex h-full flex-col border-line-strong bg-panel shadow-2xl shadow-black/60 sm:rounded-l-2xl sm:border-y sm:border-l';
export const cerrar =
  'grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-muted transition hover:bg-chip hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ring';
export const subtitulo = 'm-0 mb-2 flex items-center gap-2 text-xs font-semibold tracking-wide text-muted uppercase';
export const chipCopiar =
  'objetivo inline-flex cursor-pointer items-center gap-1 rounded-md border border-line-strong bg-field px-2 py-0.5 font-mono text-[0.6875rem] text-fg-2 transition hover:border-brand-ring hover:text-fg focus-visible:outline-2 focus-visible:outline-brand-ring';
export const errorCampo = 'm-0 text-xs text-danger-fg';
export const enlaceAgregar =
  'cursor-pointer rounded text-xs font-semibold text-brand-soft hover:underline focus-visible:outline-2 focus-visible:outline-brand-ring in-data-[rol=ejecutivo]:hidden';
/** Lo que solo pueden hacer aprobación y admins (crear, editar, desactivar, eliminar). */
export const soloAdministra = 'in-data-[rol=ejecutivo]:hidden';
export const vacioCaja = 'm-0 flex items-center justify-between gap-3 rounded-lg border border-dashed border-line-strong px-3 py-2.5 text-xs text-muted';
/** Drawers de detalle anchos (mitad de pantalla, mínimo 54rem) en dos columnas: resumen fijo | lista */
export const drawerAncho = 'sm:max-w-[min(100vw,max(50vw,54rem))]';
export const drawerCuerpo = 'grid min-h-0 flex-1 border-t border-line-soft max-md:overflow-y-auto md:grid-cols-2';
export const drawerResumen = 'flex flex-col gap-4 border-line-soft p-5 max-md:border-b md:min-h-0 md:overflow-y-auto md:border-r';
export const drawerLista = 'flex flex-col md:min-h-0';
/** Caja que se desplaza sola cuando la lista es larga (el drawer no) */
export const drawerPanel = 'px-5 py-3.5 md:min-h-0 md:flex-1 md:overflow-y-auto md:overscroll-contain';
export const pestanaDrawer =
  '-mb-px inline-flex min-h-11 shrink-0 cursor-pointer whitespace-nowrap items-center gap-1.5 border-b-2 border-transparent px-2.5 text-[0.8125rem] font-medium text-muted transition hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-ring aria-selected:border-brand aria-selected:text-fg';
export const datosCaja = 'm-0 flex flex-col divide-y divide-line-soft rounded-lg border border-line bg-well px-3 text-[0.8125rem]';
/** Fichas y formularios del Directorio: más anchos, con el contenido en dos columnas para que no haya que desplazarse */
export const fichaAncha = 'sm:max-w-[min(100vw,52rem)]';
export const dosColumnas = 'md:block md:columns-2 md:gap-5 md:*:mb-5 md:*:break-inside-avoid';
