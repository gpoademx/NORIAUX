/**
 * Pestañas de la ficha del Directorio (components/directorio/FichaPestanas.astro): Datos generales, Socios, Cuentas
 * bancarias, Comisiones y cargos y Documentos, solo como información.
 */
import { q, qa } from './ui';
import { copiar, formatoClabe } from './directorio';
import { esc } from './listaTesoreria';

export interface DatosFicha {
  /** Filas de Datos generales: [etiqueta, valor]; los vacíos se muestran como "—" */
  datos: [string, string | undefined][];
  socios: { nombre: string; rfc?: string | undefined }[];
  cuentas: { banco: string; clabe: string; titular?: string | undefined }[];
  comisiones: {
    titulo: string;
    vacio: string;
    filas: { nombre: string; detalle?: string | undefined; valor?: string | undefined }[];
    ajustes?: [string, string][] | undefined;
  };
  documentos: { nombre: string; tamano: number; fecha: string }[];
}

const fila = (etiqueta: string, valor: string) =>
  `<div class="flex items-start justify-between gap-4 py-2"><dt class="shrink-0 text-muted">${esc(etiqueta)}</dt><dd class="m-0 min-w-0 text-right font-medium break-words ${valor === '—' ? 'text-muted' : ''}">${esc(valor)}</dd></div>`;
const tarjeta = 'flex items-center gap-3 rounded-lg border border-line bg-well px-3 py-2';
const peso = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);

export function irPestanaFicha(id: string) {
  for (const b of qa<HTMLElement>('[data-ft]')) {
    b.setAttribute('aria-selected', String(b.dataset.ft === id));
    // En pantallas angostas la barra se desliza: la pestaña elegida queda a la vista
    if (b.dataset.ft === id && b.offsetParent) b.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  for (const p of qa<HTMLElement>('[data-fp]')) p.hidden = p.dataset.fp !== id;
}

export function iniciarPestanasFicha() {
  for (const b of qa<HTMLElement>('[data-ft]')) b.addEventListener('click', () => irPestanaFicha(b.dataset.ft!));
  q('[data-fp-cuentas]').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-fp-copiar]');
    if (b) copiar(b.dataset.fpCopiar!, 'CLABE');
  });
}

export function pintarPestanasFicha(d: DatosFicha) {
  const n = (id: string, v: number | string) => (q(`[data-ftn="${id}"]`).textContent = String(v));

  q('[data-fp-datos]').innerHTML = d.datos.map(([e, v]) => fila(e, v?.trim() || '—')).join('');

  q('[data-fp-socios]').innerHTML = d.socios
    .map((s) => `<li class="${tarjeta}"><span class="grid size-8 shrink-0 place-items-center rounded-full bg-chip text-[0.6875rem] font-bold text-fg-2">${esc(s.nombre.split(' ').slice(0, 2).map((x) => x[0]).join(''))}</span><span class="min-w-0 flex-1"><span class="block truncate text-[0.8125rem] font-semibold text-fg">${esc(s.nombre)}</span><span class="block font-mono text-[0.6875rem] text-muted">${esc(s.rfc || 'Sin RFC')}</span></span></li>`)
    .join('');
  q('[data-fp-socios-vacio]').hidden = d.socios.length > 0;
  n('socios', d.socios.length);

  q('[data-fp-cuentas]').innerHTML = d.cuentas
    .map((c) => `<li class="${tarjeta}"><span class="min-w-0 flex-1"><span class="block text-[0.8125rem] font-semibold text-fg">${esc(c.banco)}${c.titular ? ` <span class="font-normal text-muted">· ${esc(c.titular)}</span>` : ''}</span><span class="block font-mono text-xs text-fg-2">${formatoClabe(c.clabe)}</span></span><button type="button" data-fp-copiar="${esc(c.clabe)}" class="shrink-0 cursor-pointer rounded-md border border-line-strong px-2 py-1 text-[0.6875rem] font-medium text-fg-2 hover:border-brand-ring hover:text-fg focus-visible:outline-2 focus-visible:outline-brand-ring">Copiar CLABE</button></li>`)
    .join('');
  q('[data-fp-cuentas-vacio]').hidden = d.cuentas.length > 0;
  n('cuentas', d.cuentas.length);

  const com = d.comisiones;
  q('[data-fp-com-titulo]').textContent = com.titulo;
  q('[data-fp-com]').innerHTML = com.filas
    .map((f) => `<li class="${tarjeta}"><span class="min-w-0 flex-1"><span class="block truncate text-[0.8125rem] font-medium text-fg">${esc(f.nombre)}</span>${f.detalle ? `<span class="block text-[0.6875rem] text-muted">${esc(f.detalle)}</span>` : ''}</span>${f.valor ? `<span class="shrink-0 text-[0.8125rem] font-semibold tabular-nums text-fg">${esc(f.valor)}</span>` : ''}</li>`)
    .join('');
  q('[data-fp-com-vacio]').textContent = com.vacio;
  q('[data-fp-com-vacio]').hidden = com.filas.length > 0;
  q('[data-fp-ajustes-caja]').hidden = !com.ajustes?.length;
  q('[data-fp-ajustes]').innerHTML = (com.ajustes ?? []).map(([e, v]) => fila(e, v)).join('');
  n('comisiones', com.filas.length || '');

  q('[data-fp-documentos]').innerHTML = d.documentos
    .map((doc) => `<li class="${tarjeta}"><span class="grid size-8 shrink-0 place-items-center rounded-lg bg-chip text-fg-2"><svg aria-hidden="true" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/></svg></span><span class="min-w-0 flex-1"><span class="block truncate text-[0.8125rem] font-semibold text-fg">${esc(doc.nombre)}</span><span class="block text-[0.6875rem] text-muted">${peso(doc.tamano)} · ${new Date(doc.fecha).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })}</span></span></li>`)
    .join('');
  q('[data-fp-documentos-vacio]').hidden = d.documentos.length > 0;
  n('documentos', d.documentos.length);
}

export const siNo = (v?: boolean) => (v ? 'Sí' : 'No');
export const porcentaje = (v?: number) => (v != null ? `${v.toLocaleString('es-MX', { maximumFractionDigits: 2 })} %` : undefined);
