/**
 * Tabla compacta de permisos por módulo (Permisos · Usuarios y Departamentos).
 * Reglas de NORIA: "Ver" habilita los demás; sin "Ver" no queda ningún otro permiso; las casillas que no
 * aplican al módulo no tienen efecto (—); estado Ninguno / Parcial / Completo.
 */
import { permisos, type Mapa, type Modulo, type Permiso } from '../data/permisos';
import { esc } from './listaTesoreria';

export type Nivel = 'ninguno' | 'parcial' | 'completo';
export const activosEn = (mapa: Mapa, m: Modulo) => (mapa[m.clave] ?? []).filter((p) => m.aplica.includes(p));
export function nivel(mapa: Mapa, m: Modulo): Nivel {
  const n = activosEn(mapa, m).length;
  return !n ? 'ninguno' : n === m.aplica.length ? 'completo' : 'parcial';
}

const chip = (cls: string, txt: string) => `<span class="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[0.6875rem] font-medium ${cls}"><span class="size-1.5 rounded-full bg-current"></span>${txt}</span>`;
const chips: Record<Nivel, string> = {
  ninguno: chip('bg-white/[0.04] text-muted', 'Ninguno'),
  parcial: chip('bg-warn/10 text-warn-fg', 'Parcial'),
  completo: chip('bg-ok/10 text-ok-fg', 'Completo'),
};
function sub(mapa: Mapa, m: Modulo) {
  const n = activosEn(mapa, m).length;
  if (!n) return 'Sin acceso';
  if (n === m.aplica.length) return m.aplica.length === 1 ? 'Solo usa “Ver”' : 'Acceso completo';
  return `${n} de ${m.aplica.length} permisos activos`;
}

/** Interruptor de "todo el módulo" (en NORIA: el switch de cada módulo) */
const interruptor = (m: Modulo, on: boolean, deshabilitado: boolean) =>
  `<button type="button" role="switch" data-todo="${m.clave}" aria-checked="${on}" aria-label="Todos los permisos de ${esc(m.nombre)}" title="${on ? 'Quitar todos' : 'Dar todos'}" ${deshabilitado ? 'disabled' : ''} class="relative h-4 w-7 shrink-0 cursor-pointer rounded-full bg-line-strong transition-colors after:absolute after:top-0.5 after:left-0.5 after:size-3 after:rounded-full after:bg-fg after:transition-transform focus-visible:outline-2 focus-visible:outline-brand-ring disabled:cursor-not-allowed disabled:opacity-40 aria-checked:bg-brand aria-checked:after:translate-x-3"></button>`;

/** Renglones de la tabla, agrupados por sección. `editable`: si no, todo es de solo lectura con `motivo`. */
export function filasPermisos(lista: Modulo[], mapa: Mapa, o: { editable: boolean; motivo?: string; interruptor?: boolean }) {
  let html = '';
  let seccion = '';
  for (const m of lista) {
    if (m.seccion !== seccion) {
      seccion = m.seccion;
      html += `<tr><th colspan="6" class="sticky top-[2.1rem] z-10 border-y border-line-soft bg-well px-3 py-1.5 text-left text-[0.6875rem] font-semibold tracking-wide text-muted uppercase">${seccion}</th></tr>`;
    }
    const activos = activosEn(mapa, m);
    const n = nivel(mapa, m);
    html += `<tr class="border-b border-line-soft transition-colors hover:bg-white/[0.02]">
      <td class="px-3 py-2"><span class="block font-medium text-fg">${esc(m.nombre)}</span><span class="block text-[0.6875rem] text-muted">${sub(mapa, m)}</span></td>
      <td class="px-3 py-2"><span class="flex items-center gap-2">${o.interruptor ? interruptor(m, n === 'completo', !o.editable) : ''}${chips[n]}</span></td>
      ${permisos
        .map((p) => {
          if (!m.aplica.includes(p.clave)) return `<td class="px-3 py-2 text-center text-muted" title="No tiene efecto en este módulo">—</td>`;
          const bloqueado = !o.editable || (p.clave !== 'ver' && !activos.includes('ver'));
          const motivo = !o.editable ? (o.motivo ?? '') : bloqueado ? 'Activa “Ver” primero' : '';
          return `<td class="px-3 py-2 text-center"><input type="checkbox" data-m="${m.clave}" data-p="${p.clave}" aria-label="${p.nombre} en ${esc(m.nombre)}" ${activos.includes(p.clave) ? 'checked' : ''} ${bloqueado ? 'disabled' : ''} ${motivo ? `title="${motivo}"` : ''} class="size-4 cursor-pointer accent-brand disabled:cursor-not-allowed disabled:opacity-40" /></td>`;
        })
        .join('')}
    </tr>`;
  }
  return html;
}

/** Marca o quita un permiso respetando la regla de "Ver" */
export function cambiarPermiso(mapa: Mapa, m: Modulo, p: Permiso, marcado: boolean) {
  let l = (mapa[m.clave] ?? []).filter((x) => x !== p);
  if (marcado) l.push(p);
  if (!l.includes('ver')) l = [];
  mapa[m.clave] = permisos.map((x) => x.clave).filter((x) => l.includes(x));
}
/** Da o quita todos los permisos que aplican al módulo */
export const todoElModulo = (mapa: Mapa, m: Modulo, on: boolean) => (mapa[m.clave] = on ? [...m.aplica] : []);
