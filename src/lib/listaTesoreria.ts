/**
 * Lógica común de las listas de Tesorería (components/tesoreria/Lista.astro):
 * búsqueda, conteo por estado, filtros, lista / tarjetas / kanban e indicadores.
 */
import { q, qa } from './ui';
import { coincide, atajosBusqueda, selectorVista } from './directorio';

export interface InfoEstado {
  nombre: string;
  plural: string;
  chip: string;
  punto: string;
}

export const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export const chip = (i: InfoEstado) =>
  `<span class="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[0.6875rem] font-medium whitespace-nowrap ${i.chip}"><span aria-hidden="true" class="size-1.5 rounded-full bg-current"></span>${i.nombre}</span>`;

/** Barra de avance (0 a 1) */
export const barra = (p: number) => {
  const n = Math.round(Math.min(1, Math.max(0, p)) * 100);
  return `<span class="block h-1.5 overflow-hidden rounded-full bg-line-soft"><span class="block h-full rounded-full ${n >= 100 ? 'bg-ok' : 'bg-sky'}" style="width:${n}%"></span></span>`;
};

const flecha = '<span aria-hidden="true" class="hidden text-muted @4xl:block"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="size-4"><path d="M9 6l6 6-6 6"/></svg></span>';

export interface ConfigLista<T> {
  claveVista: string;
  datos: () => T[];
  id: (t: T) => string;
  nombre: (t: T) => string;
  estado: (t: T) => string;
  estados: Record<string, InfoEstado>;
  /** Texto donde busca la caja de búsqueda */
  texto: (t: T) => (string | undefined)[];
  /** Selects del panel de Filtros y cómo filtran */
  filtros?: { el: HTMLSelectElement | HTMLInputElement; pasa: (t: T, valor: string) => boolean }[];
  ordenar: (a: T, b: T) => number;
  /** Estado con el que abre la lista (por omisión, el primer filtro) */
  inicial?: string;
  /** Qué entra en el primer filtro ("Todos" / "Activos"). Por omisión, todo. */
  activo?: (t: T) => boolean;
  /** Celdas de la fila (sin el botón); la última columna es la flecha que se agrega sola */
  fila: (t: T) => string;
  cuadro: (t: T) => string;
  mini: (t: T) => string;
  kpis: (lista: T[]) => Record<string, string>;
  vacio: (texto: string) => string;
  abrir: (id: string) => void;
}

export function montarLista<T>(c: ConfigLista<T>) {
  const buscar = q<HTMLInputElement>('[data-buscar]');
  const filas = q('[data-filas]');
  const tarjetas = q('[data-tarjetas]');
  const kanban = q('[data-kanban]');
  const vistaActual = selectorVista(() => render(), c.claveVista);
  let estado = c.inicial ?? 'todos';

  const etiqueta = (li: HTMLElement, t: T) => q('[data-ver]', li).setAttribute('aria-label', `Ver detalle de ${c.nombre(t)}`);

  function fila(t: T) {
    const li = document.createElement('li');
    li.dataset.id = c.id(t);
    li.innerHTML = `<button type="button" data-ver class="grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-4 py-3 text-left transition hover:bg-white/[0.03] focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-brand-ring @4xl:grid-cols-(--cols)">${c.fila(t)}${flecha}</button>`;
    etiqueta(li, t);
    return li;
  }
  function cuadro(t: T) {
    const li = document.createElement('li');
    li.dataset.id = c.id(t);
    li.className = 'min-w-0';
    li.innerHTML = `<button type="button" data-ver class="flex h-full w-full cursor-pointer flex-col gap-3 rounded-xl border border-line-soft bg-panel p-4 text-left transition hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-[0_8px_30px_-12px] hover:shadow-brand/40 focus-visible:outline-2 focus-visible:outline-brand-ring motion-reduce:hover:translate-y-0">${c.cuadro(t)}</button>`;
    etiqueta(li, t);
    return li;
  }
  function pintarKanban(lista: T[]) {
    kanban.replaceChildren(
      ...Object.entries(c.estados).map(([k, info]) => {
        const deEste = lista.filter((t) => c.estado(t) === k);
        const col = document.createElement('section');
        col.className = 'flex w-[17rem] shrink-0 flex-col rounded-xl bg-white/[0.02] ring-1 ring-line-soft sm:w-auto sm:min-w-[14rem] sm:flex-1 escritorio:max-h-full escritorio:min-h-0';
        col.innerHTML = `<h3 class="m-0 flex items-center gap-2 rounded-t-xl border-t-2 border-current px-3.5 pt-3 pb-2.5 text-xs font-semibold ${info.punto}"><span class="text-fg-2">${info.plural}</span><span class="ml-auto rounded-full bg-white/5 px-2 font-normal text-muted tabular-nums">${deEste.length}</span></h3><ul class="m-0 flex list-none flex-col gap-2 p-2 pt-0 escritorio:min-h-0 escritorio:overflow-y-auto"></ul>`;
        const ul = q('ul', col);
        if (!deEste.length) ul.innerHTML = '<li class="rounded-lg border border-dashed border-line-soft px-3 py-4 text-center text-xs text-muted">Nada por aquí</li>';
        for (const t of deEste) {
          const li = document.createElement('li');
          li.dataset.id = c.id(t);
          li.innerHTML = `<button type="button" data-ver class="flex w-full cursor-pointer flex-col gap-2 rounded-lg border border-line-soft bg-panel px-3 py-2.5 text-left transition hover:border-brand/50 focus-visible:outline-2 focus-visible:outline-brand-ring">${c.mini(t)}</button>`;
          etiqueta(li, t);
          ul.append(li);
        }
        return col;
      }),
    );
  }

  function render() {
    const texto = buscar.value.trim();
    const vista = vistaActual();
    const base = c.datos().filter((t) => coincide(texto, c.texto(t)) && (c.filtros ?? []).every((f) => !f.el.value || f.pasa(t, f.el.value)));
    const activo = c.activo ?? (() => true);
    const cuenta: Record<string, number> = { todos: base.filter(activo).length };
    for (const k of Object.keys(c.estados)) cuenta[k] = base.filter((t) => c.estado(t) === k).length;
    for (const el of qa('[data-filtro-estado] [data-cuenta]')) el.textContent = String(cuenta[el.dataset.cuenta!] ?? 0);

    const lista = base.filter((t) => vista === 'kanban' || (estado === 'todos' ? activo(t) : c.estado(t) === estado)).sort(c.ordenar);
    for (const [k, v] of Object.entries(c.kpis(lista))) {
      const el = document.querySelector<HTMLElement>(`[data-kpi="${k}"]`);
      if (el) el.innerHTML = v;
    }

    if (vista === 'tarjetas') tarjetas.replaceChildren(...lista.map(cuadro));
    else if (vista === 'kanban') pintarKanban(lista);
    else filas.replaceChildren(...lista.map(fila));
    q('[data-vista-lista]').hidden = !lista.length || vista !== 'lista';
    tarjetas.hidden = !lista.length || vista !== 'tarjetas';
    kanban.hidden = !lista.length || vista !== 'kanban';
    q('[data-filtro-estado]').hidden = vista === 'kanban';
    q('[data-vacio]').hidden = !!lista.length;
    if (!lista.length) q('[data-vacio-texto]').textContent = c.vacio(texto);
    const hayFiltros = !!texto || estado !== 'todos' || (c.filtros ?? []).some((f) => f.el.value);
    q('[data-limpiar]').hidden = !hayFiltros;

    const globo = document.querySelector<HTMLElement>('[data-filtros-n]');
    if (globo) {
      const n = (c.filtros ?? []).filter((f) => f.el.value).length;
      globo.hidden = !n;
      globo.textContent = String(n);
    }
  }

  if (c.inicial) q<HTMLInputElement>(`input[name="estado"][value="${c.inicial}"]`).checked = true;
  atajosBusqueda(buscar, render);
  for (const f of c.filtros ?? []) f.el.addEventListener('change', render);
  for (const r of qa<HTMLInputElement>('input[name="estado"]')) {
    r.addEventListener('change', () => {
      estado = r.value;
      render();
    });
  }
  const panel = document.querySelector<HTMLDetailsElement>('[data-filtros]');
  if (panel) {
    q('[data-quitar-filtros]').addEventListener('click', () => {
      for (const f of c.filtros ?? []) f.el.value = '';
      panel.open = false;
      render();
    });
    document.addEventListener('click', (e) => {
      if (panel.open && !panel.contains(e.target as Node)) panel.open = false;
    });
  }
  q('[data-limpiar]').addEventListener('click', () => {
    buscar.value = '';
    for (const f of c.filtros ?? []) f.el.value = '';
    q<HTMLInputElement>('input[name="estado"][value="todos"]').checked = true;
    estado = 'todos';
    render();
    buscar.focus();
  });
  for (const caja of [filas, tarjetas, kanban]) {
    caja.addEventListener('click', (e) => {
      const li = (e.target as HTMLElement).closest<HTMLElement>('[data-id]');
      if (li) c.abrir(li.dataset.id!);
    });
  }
  return { render };
}

/** Abre el selector de archivos y devuelve el archivo elegido (o null si cancela). */
export function pedirArchivo(accept = 'image/*,.pdf'): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.hidden = true;
    input.dataset.archivo = '';
    document.body.append(input);
    input.addEventListener('change', () => {
      resolve(input.files?.[0] ?? null);
      input.remove();
    });
    input.addEventListener('cancel', () => {
      resolve(null);
      input.remove();
    });
    input.click();
  });
}

/** Pestañas dentro de un drawer: [data-tab] ↔ [data-panel] */
export function pestanasDrawer(raiz: HTMLElement) {
  const ver = (v: string) => {
    qa<HTMLElement>('[data-tab]', raiz).forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === v)));
    qa<HTMLElement>('[data-panel]', raiz).forEach((p) => (p.hidden = p.dataset.panel !== v));
  };
  qa<HTMLElement>('[data-tab]', raiz).forEach((t) => t.addEventListener('click', () => ver(t.dataset.tab!)));
  q('[role=tablist]', raiz).addEventListener('keydown', (ev) => {
    if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
    const tabs = qa<HTMLElement>('[data-tab]', raiz);
    const i = tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true');
    const otra = tabs[(i + (ev.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    ver(otra.dataset.tab!);
    otra.focus();
  });
  return ver;
}

/** Fila de dato dentro de un <dl> del drawer */
export function dato(dl: HTMLElement, etiqueta: string, valor: string, mono = false) {
  const div = document.createElement('div');
  div.className = 'flex items-start justify-between gap-4 py-1.5';
  div.innerHTML = `<dt class="shrink-0 text-muted"></dt><dd class="m-0 min-w-0 text-right font-medium ${mono ? 'font-mono text-xs' : ''}"></dd>`;
  div.children[0].textContent = etiqueta;
  div.children[1].textContent = valor;
  dl.append(div);
}

/** Monto grande dentro de la caja de montos del drawer */
export function cifra(dl: HTMLElement, etiqueta: string, valor: string, color = 'text-fg', nota = '') {
  const div = document.createElement('div');
  div.className = 'min-w-0';
  div.innerHTML = `<dt class="text-[0.6875rem] text-muted"></dt><dd class="m-0 truncate text-base font-semibold tracking-tight tabular-nums ${color}"></dd>${nota ? '<dd class="m-0 text-[0.6875rem] text-muted"></dd>' : ''}`;
  div.children[0].textContent = etiqueta;
  div.children[1].textContent = valor;
  if (nota) div.children[2].textContent = nota;
  dl.append(div);
}
