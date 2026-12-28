/**
 * Pestañas de la ficha del Directorio (components/directorio/FichaPestanas.astro): Datos generales, Socios (en la
 * empresa, Traslados), Cuentas bancarias, Comisiones y cargos y Documentos, solo como información.
 */
import { q, qa } from './ui';
import { copiar, formatoClabe, type Cuenta } from './directorio';
import { esc } from './listaTesoreria';
import { diagramaFlujo, diagramaTraslados } from './diagramaTraslados';

export interface DatosFicha {
  /** Filas de Datos generales: [etiqueta, valor]; los vacíos se muestran como "—" */
  datos: [string, string | undefined][];
  /** Clientes y contrapartes; la empresa no lleva socios */
  socios?: { nombre: string; rfc?: string | undefined }[] | undefined;
  /** Solo la empresa: a qué intermediarias puede trasladar (sin lista: a cualquiera del grupo) */
  traslados?: { origen: string; todas: boolean; empresas: string[] } | undefined;
  /** Sindicatos: empresas con las que trabaja (nombres), en esquema desde el sindicato */
  empresasSindicato?: { origen: string; empresas: string[] } | undefined;
  cuentas: Cuenta[];
  comisiones: {
    titulo: string;
    /** Explicación debajo del título (la misma de la pantalla de Editar) */
    nota?: string | undefined;
    vacio: string;
    filas: { nombre: string; detalle?: string | undefined; valor?: string | undefined }[];
    /** [ajuste, valor, qué significa (opcional, va en una burbuja de ayuda)] */
    ajustes?: [string, string, string?][] | undefined;
    /** Las filas se ven como esquema de flujo desde el registro (origen); sinPorcentaje: sin la pastilla de %;
     *  sinValor: qué dice la pastilla cuando falta el dato (por omisión "Sin %") */
    esquema?: { origen: string; sinPorcentaje?: boolean; sinValor?: string } | undefined;
    /** Un segundo esquema debajo (comisionista: empresas que maneja, con su %) */
    segundo?: { titulo: string; nota?: string; origen: string; filas: { nombre: string; valor?: string | undefined }[]; vacio: string } | undefined;
  };
  documentos: { nombre: string; tamano: number; fecha: string }[];
}

const fila = (etiqueta: string, valor: string) =>
  `<div class="flex items-start justify-between gap-4 py-2"><dt class="shrink-0 text-muted">${esc(etiqueta)}</dt><dd class="m-0 min-w-0 text-right font-medium break-words ${valor === '—' ? 'text-muted' : ''}">${esc(valor)}</dd></div>`;
/** Ícono de información con burbuja (mismo diseño que components/Ayuda.astro), para HTML armado en el cliente */
let idAyuda = 0;
const ayuda = (texto: string, etiqueta: string) => {
  const id = `fp-ayuda-${++idAyuda}`;
  return `<span class="group/ayuda relative ml-1 inline-flex align-middle"><button type="button" aria-label="${esc(etiqueta)}" aria-describedby="${id}" class="grid size-6 cursor-help place-items-center rounded-full text-muted transition-colors hover:text-fg focus-visible:text-fg focus-visible:outline-2 focus-visible:outline-brand-ring"><svg aria-hidden="true" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg></button><span id="${id}" role="tooltip" class="pointer-events-none absolute top-full left-1/2 z-30 mt-2 w-64 -translate-x-1/2 -translate-y-1 rounded-lg border border-line-strong bg-panel-hi px-3 py-2 text-left text-xs leading-relaxed font-normal text-fg-2 opacity-0 shadow-xl shadow-black/40 transition-[opacity,translate] duration-150 ease-out group-focus-within/ayuda:translate-y-0 group-focus-within/ayuda:opacity-100 group-hover/ayuda:translate-y-0 group-hover/ayuda:opacity-100 motion-reduce:transition-none">${esc(texto)}<span aria-hidden="true" class="absolute bottom-full left-1/2 -mb-px size-2 -translate-x-1/2 translate-y-1 rotate-45 border-t border-l border-line-strong bg-panel-hi"></span></span></span>`;
};
const tarjeta = 'flex items-center gap-3 rounded-lg border border-line bg-well px-3 py-2';
const mxn = (n: number) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(n);
const etiqueta = (txt: string, tono: string) => `<span class="rounded-full px-1.5 py-px text-[0.625rem] font-semibold ${tono}">${txt}</span>`;
const dato = (e: string, v: string) => `<span class="min-w-0"><span class="block text-[0.625rem] text-muted">${esc(e)}</span><span class="block truncate text-[0.6875rem] font-medium text-fg-2 tabular-nums">${esc(v)}</span></span>`;

/** Una cuenta: lo mismo que se configura al editar (alias, banco, moneda, estado, límites y datos internacionales) */
function cuentaFicha(c: Cuenta, i: number) {
  const activa = c.activa !== false;
  const lim = c.limites ?? {};
  const limites = [
    ['Por operación', lim.operacion],
    ['Mensual acumulado', lim.mensual],
    ['Anual acumulado', lim.anual],
  ] as const;
  const conLimites = limites.some(([, v]) => v);
  const intl = c.internacional ?? {};
  const internacional = (
    [
      ['SWIFT', intl.swift],
      ['ABA', intl.aba],
      ['IBAN', intl.iban],
      ['Banco intermediario', intl.bancoIntermediario],
    ] as const
  ).filter(([, v]) => v);
  return `<li class="flex flex-col gap-2 rounded-lg border border-line bg-well px-3 py-2.5 ${activa ? '' : 'opacity-75'}">
    <div class="flex items-start gap-2">
      <span class="min-w-0 flex-1">
        <span class="flex flex-wrap items-center gap-1.5"><span class="truncate text-[0.8125rem] font-semibold text-fg">${esc(c.alias || c.banco)}</span><span class="text-[0.6875rem] text-muted">Cuenta ${i + 1}</span></span>
        <span class="block text-[0.6875rem] text-muted">${esc(c.banco)}${c.titular ? ` · ${esc(c.titular)}` : ''}</span>
      </span>
      ${etiqueta(c.moneda ?? 'MXN', 'bg-ok/15 text-ok-fg')}
      ${etiqueta(activa ? 'Activa' : 'Inactiva', activa ? 'bg-brand/15 text-brand-soft' : 'bg-danger/15 text-danger-fg')}
    </div>
    <div class="flex items-center justify-between gap-2"><span class="min-w-0"><span class="block font-mono text-xs text-fg-2">CLABE ${formatoClabe(c.clabe)}</span>${c.clabe.length === 18 ? `<span class="block text-[0.6875rem] text-muted">Plaza ${c.clabe.slice(3, 6)} · Cuenta ${c.clabe.slice(6, 17)}</span>` : ''}</span><button type="button" data-fp-copiar="${esc(c.clabe)}" class="shrink-0 cursor-pointer rounded-md border border-line-strong px-2 py-1 text-[0.6875rem] font-medium text-fg-2 hover:border-brand-ring hover:text-fg focus-visible:outline-2 focus-visible:outline-brand-ring">Copiar CLABE</button></div>
    <div class="border-t border-line-soft pt-2">
      <span class="mb-1 block text-[0.625rem] font-medium text-muted">Límites de ingresos</span>
      ${conLimites ? `<div class="grid grid-cols-3 gap-2">${limites.map(([e, v]) => dato(e, v ? mxn(v) : 'Sin límite')).join('')}</div>` : '<span class="block text-[0.6875rem] text-muted">Sin límites capturados.</span>'}
    </div>
    ${internacional.length ? `<div class="grid grid-cols-2 gap-2 border-t border-line-soft pt-2">${internacional.map(([e, v]) => dato(e, v!)).join('')}</div>` : ''}
  </li>`;
}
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

  if (d.traslados) {
    const t = d.traslados;
    q('[data-fp-tr-modo]').textContent = t.todas ? 'Puede trasladar a cualquier intermediaria de su grupo.' : 'Solo puede trasladar a estas intermediarias:';
    const esquema = q('[data-fp-traslados]');
    esquema.hidden = t.todas;
    esquema.innerHTML = t.todas ? '' : diagramaTraslados(t.origen, t.empresas.map((nombre) => ({ codigo: nombre, nombre })));
    n('traslados', t.todas ? 'Todas' : t.empresas.length);
  }

  if (d.empresasSindicato) {
    const e = d.empresasSindicato;
    q('[data-fp-empresas]').innerHTML = diagramaFlujo(
      e.origen,
      e.empresas.map((nombre) => ({ codigo: nombre, nombre })),
      { etiqueta: 'Empresas del sindicato', vacio: { editable: 'Sin empresas', consulta: 'Sin empresas' } },
    );
    n('empresas', e.empresas.length);
  }

  if (d.socios) {
  q('[data-fp-socios]').innerHTML = d.socios
    .map((s) => `<li class="${tarjeta}"><span class="grid size-8 shrink-0 place-items-center rounded-full bg-chip text-[0.6875rem] font-bold text-fg-2">${esc(s.nombre.split(' ').slice(0, 2).map((x) => x[0]).join(''))}</span><span class="min-w-0 flex-1"><span class="block truncate text-[0.8125rem] font-semibold text-fg">${esc(s.nombre)}</span><span class="block font-mono text-[0.6875rem] text-muted">${esc(s.rfc || 'Sin RFC')}</span></span></li>`)
    .join('');
  q('[data-fp-socios-vacio]').hidden = d.socios.length > 0;
  n('socios', d.socios.length);
  }

  q('[data-fp-cuentas]').innerHTML = d.cuentas.map(cuentaFicha).join('');
  q('[data-fp-cuentas-vacio]').hidden = d.cuentas.length > 0;
  n('cuentas', d.cuentas.length);

  const com = d.comisiones;
  q('[data-fp-com-titulo]').textContent = com.titulo;
  const nota = q('[data-fp-com-nota]');
  nota.textContent = com.nota ?? '';
  nota.hidden = !com.nota;
  const esquemaCom = q('[data-fp-com-esquema]');
  const conEsquema = !!com.esquema && com.filas.length > 0;
  esquemaCom.hidden = !conEsquema;
  esquemaCom.innerHTML = conEsquema
    ? diagramaFlujo(
        com.esquema!.origen,
        com.filas.map((f) => ({ codigo: f.nombre, nombre: f.nombre })),
        {
          etiqueta: com.titulo,
          extra: com.esquema!.sinPorcentaje ? undefined : (d) => {
            const v = com.filas.find((f) => f.nombre === d.nombre)?.valor;
            return `<span class="mr-1 shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums ${v ? 'bg-brand/15 text-brand-soft' : 'bg-warn/10 text-warn-fg'}">${esc(v ?? com.esquema!.sinValor ?? 'Sin %')}</span>`;
          },
        },
      )
    : '';
  q('[data-fp-com]').hidden = conEsquema;
  q('[data-fp-com]').innerHTML = com.filas
    .map((f) => `<li class="${tarjeta}"><span class="min-w-0 flex-1"><span class="block truncate text-[0.8125rem] font-medium text-fg">${esc(f.nombre)}</span>${f.detalle ? `<span class="block text-[0.6875rem] text-muted">${esc(f.detalle)}</span>` : ''}</span>${f.valor ? `<span class="shrink-0 text-[0.8125rem] font-semibold tabular-nums text-fg">${esc(f.valor)}</span>` : ''}</li>`)
    .join('');
  q('[data-fp-com-vacio]').textContent = com.vacio;
  q('[data-fp-com-vacio]').hidden = com.filas.length > 0;
  const seg = com.segundo;
  q('[data-fp-com2]').hidden = !seg;
  if (seg) {
    q('[data-fp-com2-titulo]').textContent = seg.titulo;
    q('[data-fp-com2-nota]').textContent = seg.nota ?? '';
    q('[data-fp-com2-nota]').hidden = !seg.nota;
    q('[data-fp-com2-esquema]').innerHTML = diagramaFlujo(
      seg.origen,
      seg.filas.map((f) => ({ codigo: f.nombre, nombre: f.nombre })),
      {
        etiqueta: seg.titulo,
        vacio: { editable: seg.vacio, consulta: seg.vacio },
        extra: (d) => {
          const v = seg.filas.find((f) => f.nombre === d.nombre)?.valor;
          return `<span class="mr-1 shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums ${v ? 'bg-brand/15 text-brand-soft' : 'bg-warn/10 text-warn-fg'}">${v ? esc(v) : 'Sin %'}</span>`;
        },
      },
    );
  }
  q('[data-fp-ajustes-caja]').hidden = !com.ajustes?.length;
  // La explicación de cada ajuste va en una burbuja junto a su nombre, no como texto suelto
  q('[data-fp-ajustes]').innerHTML = (com.ajustes ?? [])
    .map(([e, v, nota]) => (nota ? fila(e, v).replace('</dt>', `${ayuda(nota, `Qué significa ${e.toLowerCase()}`)}</dt>`) : fila(e, v)))
    .join('');
  n('comisiones', com.filas.length || '');

  q('[data-fp-documentos]').innerHTML = d.documentos
    .map((doc) => `<li class="${tarjeta}"><span class="grid size-8 shrink-0 place-items-center rounded-lg bg-chip text-fg-2"><svg aria-hidden="true" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/></svg></span><span class="min-w-0 flex-1"><span class="block truncate text-[0.8125rem] font-semibold text-fg">${esc(doc.nombre)}</span><span class="block text-[0.6875rem] text-muted">${peso(doc.tamano)} · ${new Date(doc.fecha).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })}</span></span></li>`)
    .join('');
  q('[data-fp-documentos-vacio]').hidden = d.documentos.length > 0;
  n('documentos', d.documentos.length);
}

export const siNo = (v?: boolean) => (v ? 'Sí' : 'No');
export const porcentaje = (v?: number) => (v != null ? `${v.toLocaleString('es-MX', { maximumFractionDigits: 2 })} %` : undefined);
