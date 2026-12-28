/** Piezas que repiten las tarjetas de Configuración */
import { botonPrimario } from '../directorio/estilos';

export const cabeza = 'm-0 text-[0.9375rem] font-semibold text-fg';
export const sub = 'm-0 mt-1 text-xs leading-relaxed text-muted';
export const caja = 'flex shrink-0 flex-col gap-3 p-4 bajo:gap-2 bajo:py-3';
export const pie = 'mt-auto flex items-center gap-3 border-t border-line-soft pt-3 bajo:pt-2';
export const aviso = 'm-0 rounded-lg border border-warn/30 bg-warn/10 px-3 py-2 text-xs leading-relaxed text-warn-fg';
export const columna = 'flex min-w-0 flex-col gap-3 xl:min-h-0 xl:overflow-y-auto';
export const guardar = [botonPrimario, 'min-h-9 px-3 text-[0.8125rem]'];
/** Símbolo dentro de un campo, a la derecha ($, %, horas…) */
export const sufijo = 'pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-muted';
